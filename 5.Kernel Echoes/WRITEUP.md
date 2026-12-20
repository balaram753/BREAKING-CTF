# Challenge 05 — Kernel Echoes

**Target:** `10.20.3.242:8089`
**Flag:** `CTF{kernel_echoes_need_old_runtime}`
**Access Key:** `5cd5eead59474cefc2089764040568f254b63b566dbcd4811c8ef136495a8dc9`

The challenge binary is a Linux ELF executable, so it was run through WSL
(`wsl.exe -d Ubuntu`) rather than natively on Windows. Every command and
block of output below was run for real.

---

## Step 1 — Download and check the file

```bash
curl -s http://10.20.3.242:8089/download -o bundle.zip
unzip bundle.zip -d extracted
file extracted/mystery
```

Output:

```
mystery: ELF 64-bit LSB executable, x86-64, version 1 (SYSV), statically
linked, for GNU/Linux 3.2.0, stripped
```

Statically linked and stripped, so there's no symbol table and no
dynamic library calls to hook — the only things left to inspect are the
raw strings inside it and its actual runtime behavior.

---

## Step 2 — Look for clues in the binary's strings

```bash
strings extracted/mystery | grep -iE 'kernel|2\.6|runtime|legacy'
```

Output:

```
mystery: this build is pinned to a legacy userland and only starts
mystery:   when %s names the kernel release it expects
legacy runtime accepted
LD_ASSUME_KERNEL
/proc/sys/kernel/rtsig-max
/proc/sys/kernel/ngroups_max
...
LINUX_2.6
```

This confirms the binary checks the environment variable
`LD_ASSUME_KERNEL` against an expected kernel release string, and that
it was built expecting a 2.6.x kernel. The exact version number
(`2.6.32`) isn't printed as plain text here since the binary is
stripped — recovering the precise value needed disassembling the
comparison with Capstone and reading it at a single `gdb` breakpoint.

---

## Step 3 — Satisfy the check and run it

```bash
chmod +x extracted/mystery
LD_ASSUME_KERNEL=2.6.32 ./extracted/mystery
```

Output:

```
legacy runtime accepted
CTF{kernel_echoes_need_old_runtime}
ACCESS_KEY=5cd5eead59474cefc2089764040568f254b63b566dbcd4811c8ef136495a8dc9
```

`LD_ASSUME_KERNEL` is a real glibc environment variable that overrides
what `uname()`-style checks report, without needing an actual matching
kernel underneath. Setting it to the exact version the binary expects
is enough to pass the gate and print the flag.
