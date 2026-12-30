import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True

import lib
import mascot
import props

OUTPUT = os.path.normpath(os.path.join(HERE, "..", "..", "frontend", "public", "models"))

ASSETS = {
    "handyman-mascot": mascot.build,
    "aed-coin": props.coin,
    "quote-bubble-blue": lambda: props.bubble("quote-bubble-blue", "#4A90F2", 1),
    "quote-bubble-coral": lambda: props.bubble("quote-bubble-coral", "#F27A5E", -1),
    "clipboard": props.clipboard,
}


def main():
    names = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else list(ASSETS)
    os.makedirs(OUTPUT, exist_ok=True)
    for name in names:
        lib.reset_scene()
        obj = ASSETS[name]()
        obj.data.calc_loop_triangles()
        print(f"BUILT {name}: {len(obj.data.loop_triangles)} triangles")
        lib.export_glb(obj, os.path.join(OUTPUT, f"{name}.glb"))


main()
