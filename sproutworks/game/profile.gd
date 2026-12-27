extends RefCounted
const SAVE := "user://greenhouse.cfg"
const OLD := ["Sunny nook","Fern terrace","Orchid house"]
var cfg := ConfigFile.new()
var stars := {}
var plots := {}
var earned := {}
var best := {}
var seeds := 0
var sound := true
var motion := true
var contrast := false
var trail := []
var daily_count := 0
var wild_count := 0

func open() -> void:
	cfg.load(SAVE)
	restore(cfg)

func restore(data: ConfigFile) -> void:
	cfg=data
	stars=cfg.get_value("garden","stars",{})
	best=cfg.get_value("garden","best",{})
	earned=cfg.get_value("garden","earned",{})
	plots=cfg.get_value("garden","plots",{})
	seeds=cfg.get_value("garden","seeds",0)
	sound=cfg.get_value("settings","sound",true)
	motion=cfg.get_value("settings","motion",true)
	contrast=cfg.get_value("settings","contrast",false)
	trail=cfg.get_value("garden","trail",[])
	daily_count=cfg.get_value("garden","days",0)
	wild_count=cfg.get_value("garden","wild",0)
	if cfg.get_value("garden","version",1)==1:
		for i in OLD.size():
			if cfg.get_value(OLD[i],"complete",false):
				stars[i]=1
				earned["stage"+str(i)]=true
				seeds+=3

func store() -> bool:
	for key in ["stars","best","earned","plots","seeds","trail"]:
		cfg.set_value("garden",key,get(key))
	cfg.set_value("garden","days",daily_count)
	cfg.set_value("garden","wild",wild_count)
	cfg.set_value("garden","version",2)
	for key in ["sound","motion","contrast"]:
		cfg.set_value("settings",key,get(key))
	return cfg.save(SAVE)==OK

func available(id: int) -> bool:
	return id>=0 and id<70 and (id==0 or stars.has(id) or stars.has(id-1))

func total() -> int:
	var n := 0
	for s in stars.values(): n+=s
	return n

func award(key: String,id: int,turns: int,par: int) -> int:
	var rank := 3 if turns<=par else (2 if turns<=par+4 else 1)
	var bonus := 0
	if id>=0:
		var old: int = stars.get(id,0)
		stars[id]=maxi(old,rank)
		bonus=maxi(0,rank-maxi(1,old))
	if not earned.has(key) and key!="custom":
		bonus+=3
		earned[key]=true
		if key.begins_with("day"): daily_count+=1
		if key.begins_with("wild"): wild_count+=1
	best[key]=mini(best.get(key,turns),turns)
	seeds+=bonus
	return bonus

func place(cell: int,item: int) -> bool:
	if cell<0 or cell>=25 or item < -1 or item>=10: return false
	if item>=0 and item>=1+floori(stars.size()/3.0): return false
	if plots.has(cell):
		seeds+=1
		plots.erase(cell)
	if item<0: return true
	if seeds<=0: return false
	plots[cell]=item
	seeds-=1
	return true

func badges() -> Array:
	return [stars.size()>0,stars.values().has(3),daily_count>0,plots.size()>=5,
		trail.size()>=3,stars.size()==70]
