#include <switch.h>

#include <cstdio>

namespace {

void drawScreen(bool showControls) {
    consoleClear();

    std::printf("\x1b[1;1HSWING SWITCH");
    std::printf("\x1b[3;1HNative Nintendo Switch port");
    std::printf("\x1b[5;1H----------------------------------------");
    std::printf("\x1b[7;1HThe native homebrew runtime is running.");
    std::printf("\x1b[9;1HThis is the platform bootstrap milestone,");
    std::printf("\x1b[10;1Hnot the complete 3D game yet.");

    if (showControls) {
        std::printf("\x1b[13;1HCONTROLS");
        std::printf("\x1b[15;1HA       Toggle this help");
        std::printf("\x1b[16;1HB       Return to status screen");
        std::printf("\x1b[17;1HPLUS    Exit to Homebrew Menu");
    } else {
        std::printf("\x1b[13;1HNext: native renderer + game input");
        std::printf("\x1b[15;1HExisting web gameplay remains untouched.");
        std::printf("\x1b[16;1HThe port will bring systems across in stages.");
        std::printf("\x1b[18;1HPress A for controls.");
    }

    std::printf("\x1b[22;1HBuild: libnx / devkitA64");
    consoleUpdate(nullptr);
}

} // namespace

int main(int argc, char** argv) {
    (void)argc;
    (void)argv;

    consoleInit(nullptr);
    consoleSetWindow(nullptr, 0, 0, 80, 30);

    // The newer libnx Pad API covers handheld Joy-Cons and standard gamepads.
    padConfigureInput(1, HidNpadStyleSet_NpadStandard);
    PadState pad{};
    padInitializeDefault(&pad);

    bool showControls = false;
    drawScreen(showControls);

    while (appletMainLoop()) {
        padUpdate(&pad);
        const u64 down = padGetButtonsDown(&pad);

        if (down & HidNpadButton_Plus) {
            break;
        }
        if (down & HidNpadButton_A) {
            showControls = true;
            drawScreen(showControls);
        } else if (down & HidNpadButton_B) {
            showControls = false;
            drawScreen(showControls);
        }

        consoleUpdate(nullptr);
    }

    consoleExit(nullptr);
    return 0;
}
