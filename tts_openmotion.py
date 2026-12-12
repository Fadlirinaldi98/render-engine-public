import asyncio, json, subprocess
import edge_tts

lines = [
 "Gurita punya tiga jantung, dan darahnya berwarna biru!",
 "Dua jantung memompa darah ke insang, satu lagi ke seluruh tubuh.",
 "Darah biru itu karena memakai tembaga, bukan zat besi seperti kita.",
 "Tembaga membuat darahnya tetap bekerja di air laut yang dingin dan miskin oksigen.",
 "Otaknya juga tersebar: dua pertiga sel saraf ada di lengan-lengannya!",
 "Jadi tiap lengan bisa merasakan, mencicipi, dan bergerak sendiri.",
 "Gurita bahkan bisa mengubah warna dan tekstur kulit dalam sekejap.",
 "Tiga jantung, darah biru, otak di lengan. Hewan ini seperti alien dari bumi sendiri!",
]

async def main():
    durs = []
    for i, t in enumerate(lines):
        p = f"ardi-line{i}.mp3"
        await edge_tts.Communicate(t, "id-ID-ArdiNeural").save(p)
        d = float(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", p]))
        durs.append(round(d, 3))
        print(i, durs[-1], t)
    json.dump({"lines": lines, "durs": durs, "voice": "id-ID-ArdiNeural"},
              open("ardi-lines.json", "w"))
    print("total", sum(durs))

asyncio.run(main())
