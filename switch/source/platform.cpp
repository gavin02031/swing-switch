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

    return {
        padGetButtonsDown(&pad),
        padGetButtons(&pad),
        {normalizeStick(move.x), normalizeStick(move.y)},
        {normalizeStick(look.x), normalizeStick(look.y)}
    };
}

} // namespace swing::platform
