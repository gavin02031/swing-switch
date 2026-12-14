#include "platform.hpp"

#include <algorithm>

namespace swing::platform {
namespace {
PadState pad{};

float normalizeStick(s32 value) {
    // libnx reports signed stick coordinates in the native HID range.
    constexpr float scale = 1.0f / 32767.0f;
    return std::clamp(static_cast<float>(value) * scale, -1.0f, 1.0f);
}
} // namespace

void initialize() {
    padConfigureInput(1, HidNpadStyleSet_NpadStandard);
    padInitializeDefault(&pad);
}

Input poll() {
    padUpdate(&pad);
    const HidAnalogStickState move = padGetStickPos(&pad, 0);
    const HidAnalogStickState look = padGetStickPos(&pad, 1);

    const u64 pressed = padGetButtonsDown(&pad);
    const u64 held = padGetButtons(&pad);
    const auto down = [pressed](u64 button) { return (pressed & button) != 0; };
    const auto isHeld = [held](u64 button) { return (held & button) != 0; };

    return {
        pressed,
        held,
        {normalizeStick(move.x), normalizeStick(move.y)},
        {normalizeStick(look.x), normalizeStick(look.y)},
        isHeld(HidNpadButton_A),
        down(HidNpadButton_A),
        isHeld(HidNpadButton_ZR),
        down(HidNpadButton_ZR),
        down(HidNpadButton_ZR) == false && (padGetButtonsUp(&pad) & HidNpadButton_ZR) != 0,
        isHeld(HidNpadButton_B),
        isHeld(HidNpadButton_ZL),
        isHeld(HidNpadButton_StickL),
        down(HidNpadButton_Plus),
        down(HidNpadButton_Minus),
        down(HidNpadButton_StickR),
        (isHeld(HidNpadButton_R) ? 1.0f : 0.0f) - (isHeld(HidNpadButton_L) ? 1.0f : 0.0f)
    };
}

} // namespace swing::platform
