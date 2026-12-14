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
    bool jump;
    bool jumpPressed;
    bool grip;
    bool gripPressed;
    bool gripReleased;
    bool dive;
    bool run;
    bool walk;
    bool pausePressed;
    bool resetPressed;
    bool facePressed;
    float zoom;
};

void initialize();
Input poll();

} // namespace swing::platform
