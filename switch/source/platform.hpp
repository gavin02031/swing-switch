#pragma once

#include <switch.h>

namespace swing::platform {

struct Stick {
    float x;
    float y;
};

struct Input {
    u64 pressed;
    u64 held;
    Stick move;
    Stick look;
};

void initialize();
Input poll();

} // namespace swing::platform
