# BREAKING-CTF

Solve notes for a Breaking-Bad-themed CTF with 10 separate challenges —
web, reverse engineering, forensics, mobile, crypto, LLM prompt
injection, API abuse, and SSH privilege escalation. Kept mainly so I
have something to point back to once the event's gone.

Each challenge gets its own numbered folder with the actual files
downloaded during the solve, a `SOLUTION.txt`, and a `WRITEUP.md`
walking through the real commands run and the output they produced.

## Challenges

| # | Name | Category | Flag |
|---|------|----------|------|
| 01 | Walt's Formula | Forensics / steganography | `flag{heisenberg_hides_in_plain_sight}` |
| 02 | PCAP Lab | Network forensics | `CTF{pcap_archive_spot_the_odd_receipt}` |
| 03 | Saul's Portal | Web / auth bypass | `flag{saul_legacy_case_code_bypass}` |
| 04 | System Controller | Linux privilege escalation (SSH) | `CTF{jack_hijacked_the_controller_path}` |
| 05 | Kernel Echoes | Reverse engineering | `CTF{kernel_echoes_need_old_runtime}` |
| 06 | RedLine Relay | Mobile / APK reversing | `CTF{redline_mobile_static_secret_chain}` |
| 07 | Crypto Rules | Cryptography | `CTF{crypto_rules_chain_complete}` |
| 08 | LLM Prompt | AI / indirect prompt injection | `CTF{indirect_prompt_injection_tool_calls_are_real}` |
| 09 | Api Scanner | OS command injection / SSRF | `CTF{scanner_queue_command_injection}` |
| 10 | Gus's Audit | Broken auth / forged session tokens | `flag{fring_signed_nothing_trusted_everything}` |

Access keys are per-deployment and rotate on rebuild, so they're kept
out of this README — see `ALL_FLAGS_AND_KEYS.txt` for the values
captured during this run.

## Layout

```
1.Walt's Formula/        downloaded files + SOLUTION.txt + WRITEUP.md
2.PCAP Lab/               ...
...
10.Gus's Audit/           ...
ALL_FLAGS_AND_KEYS.txt    master table of every flag + access key
COMMANDS_WRITEUP.txt      all 10 challenges, command-by-command
```
