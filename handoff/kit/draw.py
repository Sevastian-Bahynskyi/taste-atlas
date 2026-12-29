import random, datetime
r=random.SystemRandom()
calm=["a physiotherapist","a hearing clinic","a bookkeeper for freelancers","a will writer","a home care agency","a dentist","a funeral director","an optician","a sleep clinic"]
mid=["a bakery","a bicycle repair shop","a florist","a driving school","a swimming school for adults","an ice cream maker","a watch repairer","a cheese shop","a dog groomer","a piano tuner","a campsite"]
wild=["a planetarium","a fireworks company","a circus school","an arcade bar","a maker of synthesizers","a hot sauce brand","a night market","a record label","an escape room","a haunted house"]
for l in (calm,mid,wild): r.shuffle(l)
print("Drawn",datetime.datetime.now().isoformat(timespec="seconds"),"from three lists (calm, everyday, wild)")
print("practice, calm:",calm[0]); print("practice, wild:",wild[0])
print("short:",calm[1],"|",mid[0],"|",wild[1])
print("detailed:",calm[2],"|",mid[1],"|",wild[2])
print("spare:",mid[2],"|",wild[3])
