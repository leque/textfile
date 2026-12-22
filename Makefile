.DEFAULT_GOAL := all
SUBDIR_ALL :=
SUBDIR_CLEAN :=

include kan-on-all/rules.mk
include kan-onzu/rules.mk
include misc/ttrans/rules.mk

.PHONY: all clean

all: $(SUBDIR_ALL)
clean: $(SUBDIR_CLEAN)
