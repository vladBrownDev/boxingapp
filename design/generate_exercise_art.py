#!/usr/bin/env python3
"""
Redraws exercise reference photos in the app's punch-art style with OpenAI's image API.

Every request sends:
  - two punch illustrations (src/media/punches/) so the same fighter and style carry over,
  - the exercise's pose reference from design/exercise-references/ (when it has one),
  - a prompt built from manifest.json and the exercise's English name and cue.

Usage (from the repo root):
  python3 design/generate_exercise_art.py pushUps shoulderStretch burpees
  python3 design/generate_exercise_art.py --all
  python3 design/generate_exercise_art.py pushUps --force          # redo an existing one
  python3 design/generate_exercise_art.py --install pushUps        # copy approved art into the app
  python3 design/generate_exercise_art.py boxerSitUps --fix-frame 5 --instruction "..."
      # redraw one frame of a set in place (0-based), keeping the neighbouring frames

The API key is read from the OPENAI_API_KEY environment variable, or from a
`.env` file in the repo root containing `OPENAI_API_KEY=sk-...` (git-ignored).

Exercises whose manifest entry has "frames" are drawn as one sheet, so the man, scale and
camera stay identical, then cut into frames that the app cycles through: 4 frames as a 2x2
grid on a square sheet, 8 frames as a 4x2 grid on a landscape sheet (each tall panel is
padded to a square).

Credits: if the account runs out of credit, the run stops at once and lists what is left;
everything already generated is kept, and re-running skips it. Rate limits are retried.

Output (for review): design/exercise-art/<id>.png for stills; <id>-sheet.png plus
<id>-0.png, <id>-1.png ... for frame sets. --install writes 384px copies to
src/media/exercises/ and regenerates src/media/exercises/index.ts.
"""

import argparse
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REFS = ROOT / 'design' / 'exercise-references'
OUT = ROOT / 'design' / 'exercise-art'
APP_ART = ROOT / 'src' / 'media' / 'exercises'
TRANSLATIONS = ROOT / 'src' / 'i18n' / 'trainingTranslations.ts'

# Two punch drawings: one front-ish, one side-on, so the model sees the fighter from two angles.
STYLE_REFS = [ROOT / 'src/media/punches/LHJ.png', ROOT / 'src/media/punches/LBH.png']

# Boxing moves keep the red gloves; every other exercise swaps them for red hand wraps.
GLOVED = {'shadowBoxing', 'boxerSitUps'}

API = 'https://api.openai.com/v1'
APP_SIZE = 384
SHEET_SIZE = 1024


class Layout:
    """How a frame sheet is laid out: API image size, grid, and panel size in pixels."""

    def __init__(self, size: str, cols: int, rows: int):
        width, height = (int(v) for v in size.split('x'))
        self.size, self.cols, self.rows = size, cols, rows
        self.panel_w, self.panel_h = width // cols, height // rows

    def position(self, index: int) -> str:
        row, col = divmod(index, self.cols)
        if self.rows == 2 and self.cols == 2:
            return ['top-left', 'top-right', 'bottom-left', 'bottom-right'][index]
        return f'row {row + 1}, column {col + 1}'


LAYOUTS = {4: Layout('1024x1024', 2, 2), 8: Layout('1536x1024', 4, 2)}


class OutOfCredit(Exception):
    """The account has no credit left; nothing more can be generated until it is topped up."""


def load_key() -> str:
    key = os.environ.get('OPENAI_API_KEY')
    env_file = ROOT / '.env'
    if not key and env_file.exists():
        for line in env_file.read_text().splitlines():
            if line.strip().startswith('OPENAI_API_KEY='):
                key = line.split('=', 1)[1].strip().strip('"').strip("'")
    if not key:
        sys.exit('No API key: set OPENAI_API_KEY or add OPENAI_API_KEY=... to .env in the repo root.')
    return key


def english_strings() -> dict:
    """Exercise names and cues from the English block of trainingTranslations.ts."""
    text = TRANSLATIONS.read_text()
    en_block = text.split('export const trainingEn', 1)[1].split('} as const;', 1)[0]
    pattern = re.compile(r"""'exercise\.(\w+)\.(name|cue)':\s*(['"])(.*?)(?<!\\)\3,""")
    strings: dict = {}
    for ex_id, field, _quote, value in pattern.findall(en_block):
        strings.setdefault(ex_id, {})[field] = value.replace("\\'", "'")
    return strings


def build_prompt(ex_id: str, entry: dict, strings: dict, has_pose_ref: bool) -> str:
    if entry.get('frames'):
        return build_sheet_prompt(ex_id, entry, strings, has_pose_ref)
    name = strings.get(ex_id, {}).get('name', ex_id)
    cue = strings.get(ex_id, {}).get('cue', '')
    hands = hands_for(ex_id)
    pose = (
        'Copy the body position from the last reference image (a photo). Use the photo only '
        'for the pose: ignore the person, clothing, gym, equipment and camera angle in it, and '
        'never copy its background, lighting or colours.'
        if has_pose_ref
        else 'There is no photo for this pose; draw it from the description.'
    )
    notes = entry.get('notes') or ''
    # The app's cues are coaching tips ("drop to knees if needed") that would mislead the
    # drawing when a photo already fixes the pose, so they only help text-only exercises.
    description = notes if has_pose_ref else f'{cue} {notes}'
    return f"""Redraw a fitness illustration of the exercise "{name}".

Character: the exact same man as in the first two reference images (boxing illustrations): \
athletic build, short dark hair, clean-shaven, black sleeveless tank top, dark charcoal \
shorts, black trainers. Keep his face, hair, proportions and outfit identical. {hands}

Pose: {pose} {description}

Style: match the first two reference images exactly. Clean vector-like line art with bold \
black outlines, flat fills, light grey shading on skin and clothes, no gradients, no texture, \
no text, no logos. Exactly one figure in one single pose: never a sequence, step-by-step \
panels or several copies of him. Full body visible and centred with some margin, as large in \
the frame as the boxer in the references. Plain solid background in dark charcoal #1C1C24 filling the whole \
square, no floor, no props, no mat, no shadow under him. Square image."""


CHARACTER = (
    'the exact same man as in the first two reference images (boxing illustrations): '
    'athletic build, short dark hair, clean-shaven, black sleeveless tank top, dark charcoal '
    'shorts, black trainers. Keep his face, hair, proportions and outfit identical.'
)

STYLE = (
    'match the first two reference images exactly. Clean vector-like line art with bold black '
    'outlines, flat fills, light grey shading on skin and clothes, no gradients, no texture, '
    'no text, no logos.'
)


def hands_for(ex_id: str) -> str:
    if ex_id in GLOVED:
        return 'He wears the same red boxing gloves with black cuffs as in the style references.'
    return ('He has taken his gloves off for this exercise: bare hands with red hand wraps '
            'around the knuckles and wrists, so the red accent stays.')


def build_sheet_prompt(ex_id: str, entry: dict, strings: dict, has_pose_ref: bool) -> str:
    name = strings.get(ex_id, {}).get('name', ex_id)
    cue = strings.get(ex_id, {}).get('cue', '')
    frames = entry['frames']
    layout = LAYOUTS[len(frames)]
    steps = ' '.join(
        f'Panel {i + 1} ({layout.position(i)}): {f}.' for i, f in enumerate(frames)
    )
    pose = (
        'The last reference images are photos of the start and end of the movement: use them only '
        'for body positions, ignore the person, clothing, gym and equipment in them, and never '
        'copy their background, lighting or colours.'
        if has_pose_ref
        else 'Draw the positions from the descriptions.'
    )
    shape = 'square' if layout.panel_w == layout.panel_h else 'tall'
    return f"""Draw a {len(frames)}-frame animation sheet of the exercise "{name}" as a grid of \
{layout.cols} columns and {layout.rows} rows, read left to right, top row first.

Layout: the image is split into {len(frames)} equal {shape} panels, exactly \
{layout.panel_w}x{layout.panel_h} pixels each, with no borders, gutters, dividing lines, numbers \
or text. Every panel has the same solid dark charcoal #1C1C24 background, so the grid itself is \
invisible. Each panel shows one full-body figure, centred in its own panel with clear margin, \
never crossing into another panel.

Frames, in order: {steps} {pose} {cue if not has_pose_ref else ''}

Consistency: the panels play in a loop as an animation, so the man must be the same size, seen \
from the same camera angle, with his feet or hands planted on the same spot in every panel. Only \
his body position changes between panels.

Character: {CHARACTER} {hands_for(ex_id)}

Style: {STYLE} No floor line, no props, no mat, no shadow under him. No glow, halo, \
rim light or outline around him and no vignette: the background is one perfectly flat, uniform \
#1C1C24 colour from edge to edge, exactly like the style references."""


def multipart(fields: dict, files: list) -> tuple:
    boundary = uuid.uuid4().hex
    parts = []
    for key, value in fields.items():
        parts.append(
            f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"\r\n\r\n{value}\r\n'.encode()
        )
    for key, path in files:
        mime = 'image/png' if path.suffix == '.png' else 'image/jpeg'
        parts.append(
            f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"; '
            f'filename="{path.name}"\r\nContent-Type: {mime}\r\n\r\n'.encode()
            + path.read_bytes()
            + b'\r\n'
        )
    parts.append(f'--{boundary}--\r\n'.encode())
    return b''.join(parts), f'multipart/form-data; boundary={boundary}'


def request(key: str, method: str, path: str, body: bytes = None, content_type: str = None) -> dict:
    req = urllib.request.Request(API + path, data=body, method=method)
    req.add_header('Authorization', f'Bearer {key}')
    if content_type:
        req.add_header('Content-Type', content_type)
    try:
        with urllib.request.urlopen(req, timeout=600) as resp:
            return json.loads(resp.read())
    except urllib.error.HTTPError as err:
        detail = err.read().decode(errors='replace')
        if any(code in detail for code in ('insufficient_quota', 'billing_hard_limit', 'billing_not_active')):
            raise OutOfCredit(detail) from None
        raise RuntimeError(f'HTTP {err.code}: {detail}') from None


def pick_model(key: str) -> str:
    models = request(key, 'GET', '/models')['data']
    image_models = [m for m in models if m['id'].startswith('gpt-image') and 'mini' not in m['id']]
    if not image_models:
        sys.exit('This API key has no gpt-image model available (the account may need verification).')
    return max(image_models, key=lambda m: m.get('created', 0))['id']


def generate(key: str, model: str, quality: str, ex_id: str, entry: dict, strings: dict) -> Path:
    is_sheet = bool(entry.get('frames'))
    pose_file = entry.get('file')
    if is_sheet and pose_file:
        # Both photo frames: the start and end of the movement.
        pose_refs = sorted(REFS.glob(f'{ex_id}-[01].jpg'))
    else:
        pose_refs = [REFS / pose_file] if pose_file else []
    style_refs = list(STYLE_REFS)
    if not pose_refs and entry.get('reference'):
        style_refs.append(ROOT / entry['reference'])
    files = [('image[]', p) for p in style_refs + pose_refs]

    frames = entry.get('frames') or []
    fields = {
        'model': model,
        'prompt': build_prompt(ex_id, entry, strings, bool(pose_refs)),
        'size': LAYOUTS[len(frames)].size if is_sheet else f'{SHEET_SIZE}x{SHEET_SIZE}',
        'quality': quality,
        'n': '1',
        'input_fidelity': 'high',
    }
    result = post_with_retries(key, fields, files)

    OUT.mkdir(parents=True, exist_ok=True)
    for stale in [OUT / f'{ex_id}.png', OUT / f'{ex_id}-sheet.png', *OUT.glob(f'{ex_id}-[0-9].png')]:
        stale.unlink(missing_ok=True)
    out = OUT / (f'{ex_id}-sheet.png' if is_sheet else f'{ex_id}.png')
    out.write_bytes(base64.b64decode(result['data'][0]['b64_json']))
    if is_sheet:
        slice_sheet(ex_id, out, LAYOUTS[len(frames)])
    usage = result.get('usage')
    if usage:
        print(f'  tokens: {usage.get("input_tokens")} in / {usage.get("output_tokens")} out')
    return out


def post_with_retries(key: str, fields: dict, files: list) -> dict:
    """Rate limits and server hiccups are retried with a growing wait; running out of credit
    is not (OutOfCredit propagates so the whole run can stop)."""
    for attempt in range(5):
        body, ctype = multipart(fields, files)
        try:
            return request(key, 'POST', '/images/edits', body, ctype)
        except RuntimeError as err:
            text = str(err)
            if 'input_fidelity' in text and 'input_fidelity' in fields:
                del fields['input_fidelity']  # not every model accepts it
                continue
            retryable = text.startswith(('HTTP 429', 'HTTP 500', 'HTTP 502', 'HTTP 503'))
            if not retryable or attempt == 4:
                raise
            time.sleep(20 * (attempt + 1))
        except (TimeoutError, urllib.error.URLError):
            if attempt == 4:
                raise
            time.sleep(20 * (attempt + 1))
    raise RuntimeError('gave up after retries')


def fix_frame(key: str, model: str, quality: str, ex_id: str, index: int, instruction: str) -> Path:
    """Redraws a single frame of a frame set by editing it, with the frames either side as
    references, so the man, scale and position still match the rest of the loop. The original
    is kept as <id>-<n>.orig.png."""
    target = OUT / f'{ex_id}-{index}.png'
    if not target.exists():
        sys.exit(f'No frame {target.name} to fix')
    frames = sorted(OUT.glob(f'{ex_id}-[0-9].png'))
    neighbours = [f for f in frames if f.name in (f'{ex_id}-{index - 1}.png', f'{ex_id}-{index + 1}.png')]
    files = [('image[]', p) for p in [target, *neighbours, *STYLE_REFS]]
    prompt = f"""Edit the first image, one frame of an exercise animation. Keep everything that is \\
not mentioned exactly as it is: the same man, outfit, line style, size, position in the frame, \\
legs, head and the flat #1C1C24 background. The next images are the frames before and after it \\
in the loop; the edited frame must sit naturally between them. Change only this: {instruction}

{CHARACTER} {hands_for(ex_id)} Style: {STYLE}"""
    fields = {
        'model': model,
        'prompt': prompt,
        'size': f'{SHEET_SIZE}x{SHEET_SIZE}',
        'quality': quality,
        'n': '1',
        'input_fidelity': 'high',
    }
    result = post_with_retries(key, fields, files)
    backup = OUT / f'{ex_id}-{index}.orig.png'
    if not backup.exists():
        shutil.copy(target, backup)
    raw = OUT / f'{ex_id}-{index}.raw.png'
    raw.write_bytes(base64.b64decode(result['data'][0]['b64_json']))
    width = subprocess.run(['magick', 'identify', '-format', '%w', str(target)],
                           check=True, capture_output=True, text=True).stdout
    subprocess.run(['magick', str(raw), '-resize', f'{width}x{width}!', str(target)],
                   check=True, capture_output=True)
    raw.unlink()
    return target


def slice_sheet(ex_id: str, sheet: Path, layout: Layout) -> None:
    """Cuts a sheet into <id>-0.png, <id>-1.png ... in reading order. Tall panels (8-frame
    sheets) are padded left and right with the sheet's own background to make them square,
    so the whole figure is kept. Uses ImageMagick: sips measures crop offsets from the image
    centre, which makes corner crops unreliable."""
    if not shutil.which('magick'):
        sys.exit('Cutting frame sheets needs ImageMagick: brew install imagemagick')
    subprocess.run(
        ['magick', str(sheet), '-crop', f'{layout.cols}x{layout.rows}@', '+repage', '+adjoin',
         str(OUT / f'{ex_id}-%d.png')],
        check=True, capture_output=True,
    )
    if layout.panel_w != layout.panel_h:
        side = max(layout.panel_w, layout.panel_h)
        r, g, b = background_colour(sheet)
        for frame in sorted(OUT.glob(f'{ex_id}-[0-9].png')):
            subprocess.run(
                ['magick', str(frame), '-background', f'rgb({r:.0f},{g:.0f},{b:.0f})', '-gravity',
                 'center', '-extent', f'{side}x{side}', str(frame)],
                check=True, capture_output=True,
            )


CARD_COLOUR = '#1C1C24'


def background_colour(src: Path) -> tuple:
    """Average colour of the four 24px corners of an image, as 0-255 RGB."""
    if not shutil.which('magick'):
        sys.exit('Installing art needs ImageMagick: brew install imagemagick')
    out = subprocess.run(
        ['magick', str(src), '(', '+clone', '-crop', '24x24+0+0', ')', '(', '-clone', '0',
         '-gravity', 'NorthEast', '-crop', '24x24+0+0', ')', '(', '-clone', '0', '-gravity',
         'SouthWest', '-crop', '24x24+0+0', ')', '(', '-clone', '0', '-gravity', 'SouthEast',
         '-crop', '24x24+0+0', ')', '-delete', '0', '+repage', '-append', '-format',
         '%[fx:255*mean.r] %[fx:255*mean.g] %[fx:255*mean.b]', 'info:'],
        check=True, capture_output=True, text=True,
    ).stdout.split()
    return tuple(float(v) for v in out)


def normalise_command(src: Path, dest: Path) -> list:
    """The model's background lands a few shades off the card colour, which shows as a box
    around the art. Shifting every pixel by the difference puts the background exactly on
    the card colour; the figure moves by the same few levels, which is invisible. (A flood
    fill would bleed into his near-black clothes.) Then the image is shrunk to app size."""
    target = tuple(int(CARD_COLOUR[i:i + 2], 16) for i in (1, 3, 5))
    current = background_colour(src)
    shifts = []
    for channel, want, have in zip('RGB', target, current):
        delta = want - have
        op = 'add' if delta >= 0 else 'subtract'
        shifts += ['-channel', channel, '-evaluate', op, f'{abs(delta) / 255 * 100:.3f}%']
    # The art is flat colour, so a 64-colour palette looks identical at about a third of the
    # file size (100+ frames add up in the app download).
    return ['magick', str(src), *shifts, '+channel', '-resize', f'{APP_SIZE}x{APP_SIZE}',
            '-dither', 'None', '-colors', '64', '-define', 'png:compression-level=9', f'PNG8:{dest}']


def install(ex_id: str) -> None:
    frames = sorted(OUT.glob(f'{ex_id}-[0-9].png'))
    sources = frames or [OUT / f'{ex_id}.png']
    if not sources[0].exists():
        sys.exit(f'No generated art for {ex_id} in {OUT}')
    APP_ART.mkdir(parents=True, exist_ok=True)
    for stale in [APP_ART / f'{ex_id}.png', *APP_ART.glob(f'{ex_id}-[0-9].png')]:
        stale.unlink(missing_ok=True)
    for src in sources:
        dest = APP_ART / src.name
        subprocess.run(
            normalise_command(src, dest),
            check=True, capture_output=True,
        )
        print(f'installed {dest.relative_to(ROOT)}')


def write_registry() -> None:
    """Regenerates src/media/exercises/index.ts from the installed files. require() needs
    literal paths, so the app can't discover these images on its own."""
    by_id: dict = {}
    for png in sorted(APP_ART.glob('*.png')):
        match = re.fullmatch(r'(\w+?)(?:-(\d))?\.png', png.name)
        if match:
            by_id.setdefault(match.group(1), []).append(png.name)
    lines = [
        '// Generated by design/generate_exercise_art.py --install. Do not edit by hand.',
        "import { ImageSourcePropType } from 'react-native';",
        '',
        '/** Art per exercise id: one image for a still, several for frames that cycle. */',
        'export const EXERCISE_ART: Record<string, ImageSourcePropType[]> = {',
    ]
    for ex_id, names in by_id.items():
        requires = ', '.join(f"require('./{n}')" for n in names)
        lines.append(f'  {ex_id}: [{requires}],')
    lines += ['};', '']
    (APP_ART / 'index.ts').write_text('\n'.join(lines))
    print(f'wrote {(APP_ART / "index.ts").relative_to(ROOT)} ({len(by_id)} exercises)')


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('ids', nargs='*', help='exercise ids, e.g. pushUps burpees')
    parser.add_argument('--all', action='store_true', help='every exercise in the manifest')
    parser.add_argument('--force', action='store_true', help='regenerate even if art exists')
    parser.add_argument('--quality', default='high', choices=['low', 'medium', 'high'])
    parser.add_argument('--model', help='image model id (default: newest gpt-image model on the account)')
    parser.add_argument('--install', action='store_true', help='copy existing art into the app at 384px')
    parser.add_argument('--jobs', type=int, default=3, help='requests in parallel (default 3)')
    parser.add_argument('--fix-frame', type=int, help='redraw this frame (0-based) of one exercise')
    parser.add_argument('--instruction', help='what to change, with --fix-frame')
    args = parser.parse_args()

    manifest = json.loads((REFS / 'manifest.json').read_text())['exercises']
    ids = list(manifest) if args.all else args.ids
    unknown = [i for i in ids if i not in manifest]
    if not ids or unknown:
        sys.exit(f'Unknown or missing exercise ids: {unknown or "(none given)"}')

    if args.install:
        for ex_id in ids:
            install(ex_id)
        write_registry()
        return

    key = load_key()
    model = args.model or pick_model(key)
    strings = english_strings()

    if args.fix_frame is not None:
        if len(ids) != 1 or not args.instruction:
            sys.exit('--fix-frame needs exactly one exercise id and --instruction')
        out = fix_frame(key, model, args.quality, ids[0], args.fix_frame, args.instruction)
        print(f'fixed {out.relative_to(ROOT)} (original kept as .orig.png); run --install to use it')
        return

    print(f'model: {model}, quality: {args.quality}, jobs: {args.jobs}')

    todo = []
    for ex_id in ids:
        target = f'{ex_id}-sheet.png' if manifest[ex_id].get('frames') else f'{ex_id}.png'
        if (OUT / target).exists() and not args.force:
            print(f'{ex_id}: exists, skipping (use --force to redo)')
        else:
            todo.append(ex_id)

    out_of_credit = threading.Event()
    done, failed = [], []

    def work(ex_id: str) -> None:
        if out_of_credit.is_set():
            return
        print(f'{ex_id}: generating…', flush=True)
        try:
            out = generate(key, model, args.quality, ex_id, manifest[ex_id], strings)
            done.append(ex_id)
            print(f'{ex_id}: saved {out.relative_to(ROOT)}', flush=True)
        except OutOfCredit:
            out_of_credit.set()
            print(f'{ex_id}: stopped, the account is out of credit', flush=True)
        except Exception as err:  # keep going with the others
            failed.append(ex_id)
            print(f'{ex_id}: failed: {err}', flush=True)

    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        list(pool.map(work, todo))

    left = [i for i in todo if i not in done and i not in failed]
    print(f'\ndone: {len(done)}, failed: {len(failed)}, not started: {len(left)}')
    if failed:
        print('failed: ' + ' '.join(failed))
    if out_of_credit.is_set():
        print('Out of credit. Top up, then run the same command again: finished ones are skipped.')
        print('left: ' + ' '.join(left + failed))


if __name__ == '__main__':
    main()
