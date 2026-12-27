extends SceneTree
const Flow = preload("res://flow.gd")
const Levels = preload("res://levels.gd")
const Profile = preload("res://profile.gd")
const RoundData = preload("res://round.gd")
var checks := {}

func verify(label: String,passed: bool) -> void:
	if not checks.has(label): checks[label]={"name":label,"cases":0,"failures":0}
	checks[label].cases+=1
	if not passed: checks[label].failures+=1

func hydraulics() -> void:
	for a in 16:
		var rotated:=a
		for n in 4: rotated=Flow.turn(rotated)
		verify("Four rotations",a==rotated)
		for b in 16:
			for d in 4:
				var expected:=(a&(1<<d))!=0 and (b&(1<<((d+2)%4)))!=0
				verify("Reciprocal openings",Flow.joins(a,b,1<<d)==expected)
	verify("Row boundaries",Flow.neighbor(4,2)==-1 and Flow.neighbor(5,8)==-1)
	var loop:=[]
	loop.resize(25)
	loop.fill(0)
	loop[0]=6
	loop[1]=12
	loop[5]=3
	loop[6]=9
	loop[7]=8
	verify("Closed loop",Flow.trace(loop,0).count(true)==4)

func player_systems() -> void:
	var old:=ConfigFile.new()
	old.set_value("Sunny nook","complete",true)
	var p:=Profile.new()
	p.restore(old)
	verify("Save migration",p.available(1) and not p.available(2) and p.seeds==3)
	verify("Reward accounting",p.award("stage0",0,4,4)==2 and p.total()==3)
	verify("Reward accounting",p.award("stage0",0,9,4)==0 and p.best.stage0==4)
	verify("Plot ownership",p.place(2,0) and p.seeds==4 and p.place(2,-1) and p.seeds==5)
	verify("Plot ownership",not p.place(4,9))
	verify("Editor validation",Levels.valid_trail([0,1,2]) and not Levels.valid_trail([4,5,6]))
	verify("Editor validation",not Levels.valid_trail([0,1,0]) and not Levels.valid_trail([0,1]))
	var fixture:=RoundData.new()
	fixture.start(Levels.from_paths([[0,1,2]],0,391))
	var initial:=fixture.snapshot()
	fixture.press(1)
	var next:=fixture.snapshot()
	fixture.rewind(false)
	verify("History",fixture.snapshot()==initial)
	fixture.rewind(true)
	verify("History",fixture.snapshot()==next)
	fixture.rewind(false)
	fixture.press(1)
	verify("History",fixture.future.is_empty())
	fixture.start(Levels.build(1))
	verify("History",fixture.past.is_empty() and fixture.turns==0)
	verify("Save validation",not fixture.restore([[],[],false,false,1]))

func content() -> Array:
	var catalog:=[]
	for i in Levels.TOTAL:
		var l:=Levels.build(i)
		var start:=Flow.state(l,l.initial,l.ice,false,false)
		verify("Reachable targets",Flow.state(l,l.layout,[],true,true).done)
		verify("Unfinished starts",not start.done and l.par>0)
		for f in l.flowers+l.sources: verify("Fixed endpoints",f not in l.movable)
		match l.region:
			1: verify("Desert supply",Flow.state(l,l.layout,[],false,false).leaks==0)
			2: verify("Rainfall",l.sources.size()==2 and l.drain>=0)
			3: verify("Thaw",l.ice.size()==2 and not Flow.state(l,l.layout,l.ice,true,true).done)
			4: verify("Shade",not Flow.state(l,l.layout,[],false,true).done)
			5,6: verify("Pressure",not Flow.state(l,l.layout,[],true,false).done)
		catalog.append({"number":i+1,"region":Levels.REGIONS[l.region],"name":l.title,"plants":l.flowers.size(),"rotatable":l.movable.size(),"par":l.par})
	for code in 100:
		var g:=Levels.generated(code)
		verify("Seeded puzzles",g.initial==Levels.generated(code).initial and not Flow.state(g,g.initial,[],false,false).done and Flow.state(g,g.layout,[],false,false).done)
	for season in 4:
		for code in 25:
			var l:=Levels.generated(code,season)
			verify("Seasonal puzzles",not Flow.state(l,l.initial,l.ice,false,false).done and Flow.state(l,l.layout,[],true,true).done and l.flowers.size()>0)
	return catalog

func _initialize() -> void:
	hydraulics()
	player_systems()
	var catalog:=content()
	var level:=Levels.build(9)
	var start:=Time.get_ticks_usec()
	for n in 1000: Flow.state(level,level.layout,[],true,true)
	var report:={"audit":checks.values(),"catalog":catalog,"godot":Engine.get_version_info().string,
		"metrics":{"meanFlowUs":(Time.get_ticks_usec()-start)/1000.0,"samples":1000,
		"staticBytes":OS.get_static_memory_usage(),"peakBytes":OS.get_static_memory_peak_usage()}}
	print("SPROUTWORKS ",JSON.stringify(report))
	quit(0 if checks.values().all(func(c): return c.failures==0) else 1)
