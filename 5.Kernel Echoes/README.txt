KernelEchoes
============

An old internal recovery appliance still boots, but the application it
launches dies before it can print anything useful.

Files:
- run.sh        boot the appliance under QEMU
- bzImage       appliance kernel
- rootfs.cpio   appliance root filesystem
- mystery       the application that will not start

Goal:
Find out why /mystery crashes on startup and recover the flag.

Start -- either way works:

  A. The quick way. mystery is a static x86-64 ELF, so it runs on any
     ordinary 64-bit Linux host and you do not need the VM at all:

       chmod +x mystery
       ./mystery

     Read what it prints before it dies. That message is the first clue.

  B. The whole appliance, if you would rather see it in context:

       chmod +x run.sh
       ./run.sh            # needs qemu-system-x86_64

If you get stuck, work down this list:

1. Run ./mystery on your host and read stderr. It tells you what it wants.
2. strings mystery -- the name it is asking for is in there in clear text.
3. ltrace ./mystery (or strace) to watch the lookup and the comparison happen.
4. The value it compares against is NOT in clear text. It is a short byte
   array in .data that the startup code copies into a buffer and un-masks
   with a single-byte XOR before comparing. Open mystery in Ghidra, find the
   function that runs before main -- an ELF constructor, so look in .init_array
   if the disassembler does not label it -- and read the arrays it decodes.
5. What you are looking for is a kernel release string in the usual x.y.z form.

Notes:
- The kernel source is intentionally not included.
- You may inspect or extract rootfs.cpio locally.
- The crash is part of the challenge, not a broken download.
