#!/usr/bin/env bash
# Community story: four new idle poses ("bored doing different things"), one OpenAI image call each, no retries.
# Adrian approved 4 paid images on 2026-12-07. Run from the repo root of this worktree:
#   copy your OpenAI key, then: bash proto/tools/community-idle-poses.sh   (reads the clipboard, else asks)
# Each call edits the person's current bored cut-out so the face and clothes stay the same.
# Output: proto/media/community/<id>_idle.webp (transparent, trimmed). Raw PNGs stay in /tmp.
set -euo pipefail
if [ -z "${OPENAI_API_KEY:-}" ] || [ "$OPENAI_API_KEY" = "sk-..." ]; then
  # Copy the key first: the script takes it from the clipboard, then clears the clipboard.
  CLIP="$(pbpaste 2>/dev/null | tr -d '[:space:]' || true)"
  case "$CLIP" in
    sk-*) OPENAI_API_KEY="$CLIP"; printf '' | pbcopy; echo "Key taken from clipboard (clipboard cleared).";;
    *) read -rs -p "Paste your OpenAI API key (hidden): " OPENAI_API_KEY; echo;;
  esac
fi
case "$OPENAI_API_KEY" in sk-*) ;; *) echo "That does not look like an OpenAI key (sk-...). Nothing was sent."; exit 1;; esac
MODEL="${MODEL:-gpt-image-2.6-flare}"
DIR="proto/media/community"
TMP="$(mktemp -d)"
COMMON="Same person, same face, hair and clothes as the reference photo. Full body, standing, feet on the ground, facing the camera at a slight angle, photorealistic studio photo, soft even light, transparent background, no shadow, no text, no logos, no phone. Pose:"

declare -a IDS=(ana mihai elena dan)
declare -a POSES=(
  "arms crossed, mid-yawn with one hand near her mouth, weight on one leg, visibly bored."
  "wearing plain over-ear headphones, both hands in his pockets, slouched shoulders, blank bored stare."
  "holding a plain paper takeaway coffee cup in both hands at chest height, looking down at it, bored."
  "holding a small plain snack bag in one hand, eating a crisp with the other, looking to the side, bored."
)

for i in 0 1 2 3; do
  id="${IDS[$i]}"
  python3 -c "from PIL import Image; Image.open('$DIR/${id}_bored.webp').save('$TMP/${id}_ref.png')"
  echo "-> $id (one call)"
  curl -sS https://api.openai.com/v1/images/edits \
    -H "Authorization: Bearer $OPENAI_API_KEY" \
    -F "model=$MODEL" \
    -F "image=@$TMP/${id}_ref.png" \
    --form-string "prompt=$COMMON ${POSES[$i]}" \
    -F "background=transparent" \
    -F "output_format=png" \
    -F "size=1024x1536" \
    -F "quality=high" \
    -o "$TMP/${id}.json" || { echo "   call failed for $id, not retrying"; continue; }
  python3 - "$TMP/${id}.json" "$TMP/${id}_idle.png" "$DIR/${id}_idle.webp" <<'PY'
import sys, json, base64, io
from PIL import Image
j = json.load(open(sys.argv[1]))
if "data" not in j:
    print("   no image:", j.get("error", {}).get("message", j)); sys.exit(0)
raw = base64.b64decode(j["data"][0]["b64_json"]); open(sys.argv[2], "wb").write(raw)
im = Image.open(io.BytesIO(raw)).convert("RGBA")
im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox())
im = im.resize((round(im.width * 640 / im.height), 640), Image.LANCZOS)
im.save(sys.argv[3], quality=88)
print("   saved", sys.argv[3], im.size)
PY
done
echo "raw files: $TMP"
