# Challenge 02 — PCAP Lab

**Target:** `10.20.3.242:8088`
**Flag:** `CTF{pcap_archive_spot_the_odd_receipt}`
**Access Key:** `7202ba8d51a6a931647d861daa5b17f0ec479876aacd6b666d800dd2e1f18b4b`

This challenge is a multi-hop pcap chase: each capture file hides a pointer
to the next one, buried in either UDP or ICMP packet payloads, surrounded
by decoy data designed to send you down the wrong path.

---

## Step 1 — Download the starting capture

```bash
curl -s http://10.20.3.242:8088/capture -o pollos-delivery.pcap
```

Downloads the entry-point pcap file for this challenge.

---

## Step 2 — Find the real branch to follow

```bash
tcpdump -r pollos-delivery.pcap -A | tail -30 | grep -A2 'mark=blue'
```

The capture contains packets tagged `mark=red` and `mark=blue`. Only one
of these leads anywhere real — the other is a dead end built to waste
time.

**Proof:**

![mark=blue discovery](tcpdump_mark_blue.png)

The output shows a hint embedded in the packet payload:

```
mark=blue|hint=fetch /static/<directory>/blue-harvest.pcap
```

Searching the same capture further for the accompanying directory
fragment resolves `<directory>` to `x7_p0llos_4b1f`.

---

## Step 3 — Download the next capture and inspect its ICMP traffic

```bash
curl -s http://10.20.3.242:8088/static/x7_p0llos_4b1f/blue-harvest.pcap -o blue-harvest.pcap
tcpdump -r blue-harvest.pcap -X icmp > dump2.txt
cat dump2.txt
```

This stage hides its data inside **ICMP** packets instead of UDP.

**Proof:**

![blue-harvest.pcap download and ICMP dump](tcpdump_blue-harverst_dump2.png)

---

## Step 4 — Pull out the hex fragments in sequence order

```bash
tcpdump -r blue-harvest.pcap -A icmp > dump2b.txt
grep -B1 'P2-HEX' dump2b.txt
```

Output:

```
P2-HEX seq=01 data=6d346e31
P2-HEX seq=02 data=66657374
P2-HEX seq=03 data=5f776172
P2-HEX seq=04 data=65686f75
P2-HEX seq=05 data=73655f39
P2-HEX seq=06 data=6332
```

Each packet labels its own `seq` number directly in the payload, so the
fragments can be reassembled in the correct order even if the packets
print out of sequence.

---

## Step 5 — Reassemble and decode the hex

```bash
HEX="6d346e31""66657374""5f776172""65686f75""73655f39""6332"
echo "$HEX" | xxd -r -p
```

Output:

```
m4n1fest_warehouse_9c2
```

That's the next directory name, recovered directly from the capture —
not guessed. (Building the hex string as separate quoted pieces, one
per `seq`, avoids typos from manually pasting one long string together.)

---

## Step 6 — List the directory and spot the real file

```bash
curl -s http://10.20.3.242:8088/static/m4n1fest_warehouse_9c2/ -o listing.html
cat listing.html
```

Output (truncated):

```
<h1>Index of /static/m4n1fest_warehouse_9c2/</h1>
<table>
  <thead><tr><th>Name</th><th>Size</th></tr></thead>
  <tbody>
    <tr><td><a href="definitely_NOT_decoy_FLAG_wire_007.pcap">...</a></td><td>126</td></tr>
    <tr><td><a href="definitely_NOT_decoy_FLAG_wire_015.pcap">...</a></td><td>126</td></tr>
    <tr><td><a href="definitely_NOT_decoy_FLAG_wire_023.pcap">...</a></td><td>126</td></tr>
    ...
```

This directory is deliberately filled with roughly 128 decoy files —
`.pcap` files with identical fake payloads, and `.txt` files with fake
flags such as `CTF{not_this_one}` and `CTF{wrong}`. Even the filenames
are designed to look convincing ("definitely_NOT_decoy_FLAG..."). Almost
every "flag-looking" filename in this directory follows a strict
step-of-8 numbering pattern: `00, 08, 16, 24, 32...`. One file breaks
that pattern.

---

## Step 7 — Read the real file

```bash
cat here_is_the_real_flag_17.txt
```

Output:

```
here_is_the_real_flag=CTF{pcap_archive_spot_the_odd_receipt}
access_key=7202ba8d51a6a931647d861daa5b17f0ec479876aacd6b666d800dd2e1f18b4b
```

The file is numbered `17` — the one number in the directory that doesn't
fit the step-of-8 pattern used by every decoy. That break in the pattern
is the entire puzzle.
