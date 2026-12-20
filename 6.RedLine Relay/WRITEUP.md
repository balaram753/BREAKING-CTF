# Challenge 06 — RedLine Relay

**Target:** `10.20.3.242:8081`
**Flag:** `CTF{redline_mobile_static_secret_chain}`
**Access Key:** `375c1a9a02e768dad7bf7b631674ad246fe995b36fc0b2f75b0f6567d45c5af8`
*(access key rotates on rebuild — re-extract if it's rejected; the flag is static)*

No decompiler needed for this one — the whole app turned out to be an
APK wrapped around a webpage.

---

## Step 1 — Download and unpack

```bash
curl -s http://10.20.3.242:8081/download -o app.apk
unzip app.apk -d extracted
```

An `.apk` is just a zip file. There's no real native code in this app —
it's an HTML/JS WebView wrapper — so plain `unzip` is all that's needed,
no `apktool` or `jadx`.

---

## Step 2 — Pull the obfuscated values out of the app's JS

```bash
grep -oE "identityHex *= *'[^']+'|identityKey *= *0x[0-9a-f]+|flagHex *= *'[^']+'|flagKey *= *0x[0-9a-f]+|accessHex *= *'[^']+'" extracted/assets/www/index.html
```

Output:

```
identityHex = '4156573e245b203e502345565d525d47'
identityKey = 0x13
flagHex = '6473615c5542434b4e4942784a48454e4b4278545346534e447854424455425378444f464e495a'
accessHex = '1410124416461e4617154210111f4346431045411045111416111013464315131141421e1e12451411414417451541101245174111121110431312441246411f'
flagKey = 0x27
```

There's no separate `accessKey` variable — checking where `accessHex`
is actually used in the code:

```bash
grep -n "accessHex" extracted/assets/www/index.html
```

```
flag.textContent='FLAG: '+finalFlag()+'\nACCESS_KEY: '+decodeHex(accessHex, flagKey);
```

Turns out the access key is decoded with the **same key as the flag**
(`flagKey = 0x27`) — there's no separate key for it at all.

---

## Step 3 — Decode each value

The cipher is just hex-decode, then XOR every byte against one
repeating single-byte key.

```bash
python3 -c "h='4156573e245b203e502345565d525d47'; k=0x13; print(bytes(b^k for b in bytes.fromhex(h)).decode())"
```
```
RED-7H3-C0VENANT
```

```bash
python3 -c "h='6473615c5542434b4e4942784a48454e4b4278545346534e447854424455425378444f464e495a'; k=0x27; print(bytes(b^k for b in bytes.fromhex(h)).decode())"
```
```
CTF{redline_mobile_static_secret_chain}
```

```bash
python3 -c "h='1410124416461e4617154210111f4346431045411045111416111013464315131141421e1e12451411414417451541101245174111121110431312441246411f'; k=0x27; print(bytes(b^k for b in bytes.fromhex(h)).decode())"
```
```
375c1a9a02e768dad7bf7b631674ad246fe995b36fc0b2f75b0f6567d45c5af8
```

*(Note: the Git Bash shell on this machine has no `python3` installed —
these three commands were run through WSL: `wsl.exe -d Ubuntu -- bash -c
"python3 -c \"...\""`.)*
