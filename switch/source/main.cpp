#include <switch.h>

#include "platform.hpp"

#include <cstdio>

namespace {

void drawScreen(bool showControls, const swing::platform::Input& input) {
    consoleClear();

    std::printf("\x1b[1;1HSWING SWITCH");
    std::printf("\x1b[3;1HNative Nintendo Switch port");
    std::printf("\x1b[5;1H----------------------------------------");
    std::printf("\x1b[7;1HNative platform + controller adapter active.");
    std::printf("\x1b[9;1HGameplay and original rendering are not");
    std::printf("\x1b[10;1Hported yet; this is the runtime milestone.");

    std::printf("\x1b[13;1HLEFT  %.2f  %.2f", input.move.x, input.move.y);
    std::printf("\x1b[14;1HRIGHT %.2f  %.2f", input.look.x, input.look.y);
    std::printf("\x1b[15;1HJump:%d Grip:%d Dive:%d Run:%d", input.jump, input.grip, input.dive, input.run);
    std::printf("\x1b[16;1HWalk:%d Pause:%d Reset:%d Face:%d Zoom:%.0f", input.walk, input.pausePressed, input.resetPressed, input.facePressed, input.zoom);

    if (showControls) {
        std::printf("\x1b[17;1HCONTROLS");
        std::printf("\x1b[19;1HA       Toggle this help");
        std::printf("\x1b[20;1HB       Return to status screen");
        std::printf("\x1b[21;1HPLUS    Exit to Homebrew Menu");
    } else {
        std::printf("\x1b[17;1HNext: graphics backend + gameplay runtime");
        std::printf("\x1b[19;1HStick values above are live controller input.");
        std::printf("\x1b[20;1HOriginal browser game source remains intact.");
        std::printf("\x1b[22;1HPress A for controls.");
    }

    std::printf("\x1b[26;1HBuild: libnx / devkitA64");
    consoleUpdate(nullptr);
}

} // namespace

int main(int argc, char** argv) {
    (void)argc;
    (void)argv;

    consoleInit(nullptr);
    consoleSetWindow(nullptr, 0, 0, 80, 30);
    swing::platform::initialize();

    bool showControls = false;
    while (appletMainLoop()) {
        const swing::platform::Input input = swing::platform::poll();
        if (input.pressed & HidNpadButton_Plus) {
            break;
        }
        if (input.pressed & HidNpadButton_A) {
            showControls = true;
        } else if (input.pressed & HidNpadButton_B) {
            showControls = false;
        }

        drawScreen(showControls, input);
    }

    consoleExit(nullptr);
    return 0;
}
