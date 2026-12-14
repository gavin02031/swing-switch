# Native Nintendo Switch homebrew target (libnx / devkitA64).
# Build with the official devkitPro devkita64 environment:
#   make -C switch
# Output: switch/swing-switch.nro

TARGET      := swing-switch
BUILD       := build
SOURCES     := source
DATA        :=
INCLUDES    := include

APP_TITLE   := Swing Switch
APP_AUTHOR  := gavin02031
APP_VERSION := 0.1.0

CFLAGS   += -Wall -Wextra -O2
CXXFLAGS += -std=gnu++17 -Wall -Wextra -O2

include $(DEVKITPRO)/libnx/switch_rules
