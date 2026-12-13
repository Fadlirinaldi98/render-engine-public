import asyncio, edge_tts, os
lines=["Rain, rain! Where does it come from?","First, the Sun warms puddles and the sea.","Warm water turns into invisible vapor.","The vapor floats up into the sky.","Up high, it is cool, so tiny drops form.","Many tiny drops together make a cloud.","The tiny drops bump and join together.","Bigger drops get heavy.","Gravity pulls them down. Here comes rain!","Pitter-patter! Rain splashes down.","Rain gives flowers and rivers a drink.","Water goes round and round. Keep wondering!"]
async def main():
    os.makedirs("out",exist_ok=True)
    for voice,tag in [("en-US-AnaNeural","ana"),("en-GB-MaisieNeural","maisie")]:
        for i,t in enumerate(lines,1):
            await edge_tts.Communicate(t,voice,rate="-5%").save(f"out/line-{i:02d}-{tag}.mp3")
            print(tag,i)
asyncio.run(main())
