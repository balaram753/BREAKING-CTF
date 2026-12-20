#!/bin/bash

qemu-system-x86_64 \
-kernel bzImage \
-initrd rootfs.cpio \
-m 512M \
-nographic
