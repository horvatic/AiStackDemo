extends RefCounted

const Flow = preload("res://flow.gd")
const REGIONS := ["Sunlit garden","Dune oasis","Rainforest","Winter glasshouse","Glow caves","Kyoto terraces","Lunar nursery"]
const NAMES := ["Sunny nook","Fern terrace","Orchid house","Brook bend","Willow walk","Winding trail","Hidden pool","Wild meadow","River braid","Canopy"]
const TOTAL := 70
# Ten hand-drawn networks. Each regional garden grafts another branch onto a
# network, then reorients it. Shared path segments create junctions.
const PLANS := [
	[[10,11,12,7,8,9],[12,17,18,19]],
	[[20,15,16,11,6,7,2,3,4],[11,12,13,14],[16,17,22,23,24]],
	[[0,1,6,7,8,3,4],[6,5,10,15,20],[7,12,17,16,21],[12,13,14,19,18,23,24]],
	[[5,6,11,12,13,8,3,2,1],[13,18,17,22,21],[8,9,14]],
	[[22,17,12,7,6,5,0],[7,8,9,4],[12,11,16,15],[17,18,23,24]],
	[[4,9,14,13,8,7,6,11,10,15,20],[7,2,1,0],[13,18,17,22,21],[18,19,24]],
	[[19,14,9,8,7,12,17,16,11,6,1,0],[8,3,2],[16,15,20],[17,22,23,24]],
	[[10,5,0,1,6,11,12,13,8,3,4],[11,16,21,22,23,18,19],[13,14,9],[16,15,20]],
	[[2,3,8,7,6,11,16,17,18,13,14,9,4],[6,1,0,5],[16,15,10],[17,22,21,20],[18,23,24]],
	[[24,19,18,23,22,17,12,11,6,7,8,9,4],[17,16,21,20],[11,10,5,0],[8,13,14],[6,1,2,3]]
]
# One extra branch per stage for the other six regions.
const GRAFTS := [
	[[11,6,5],[6,5,0],[17,22],[11,10,15],[17,16],[11,12],[12,13],[6,7,2],[11,12],[11,16]],
	[[7,2,3],[17,18,19],[1,2],[18,19,24],[6,1,2],[18,23],[12,11],[12,17],[8,9],[18,13]],
	[[17,22,21],[11,10,5],[6,11],[6,7],[8,3,2],[6,5],[7,6],[18,17],[13,12],[16,15]],
	[[8,3,4],[7,8,9],[7,2],[12,17],[18,19,14],[17,16],[14,13],[13,18],[11,10],[12,13]],
	[[11,16,15],[13,8,3],[12,11,16],[17,16,15],[11,10],[13,12],[11,10],[8,7],[7,12],[7,2]],
	[[18,23,24],[12,17],[18,17],[13,14],[12,13,14],[8,3],[17,18,23],[1,2],[6,5],[17,18]]
]

static func transform_cell(i: int, region: int) -> int:
	var x := i%5
	var y := floori(i/5.0)
	if region >= 4: x = 4-x
	for n in region%4:
		var old := x
		x = 4-y
		y = old
	return x+5*y

static func build(id: int) -> Dictionary:
	var region := floori(id/10.0)
	var stage := id%10
	var paths: Array = PLANS[stage].duplicate(true)
	if region: paths.append(GRAFTS[region-1][stage].duplicate())
	for path in paths:
		for j in path.size():
			path[j] = transform_cell(path[j],region)
	return from_paths(paths, region, 1109+id*103, id)

static func from_paths(paths: Array, region: int, code: int, id := -1) -> Dictionary:
	var pipes := []
	pipes.resize(Flow.COUNT)
	pipes.fill(0)
	for path in paths:
		for j in range(1,path.size()):
			var a: int = path[j-1]
			var b: int = path[j]
			var found := false
			for side in Flow.SIDES:
				if Flow.neighbor(a,side)==b:
					pipes[a] |= side
					pipes[b] |= Flow.opposite(side)
					found = true
			assert(found)
	var flowers := []
	var movable := []
	var sources := [paths[0][0]]
	for i in Flow.COUNT:
		if i in sources or pipes[i] in [0,15]: continue
		if pipes[i] in Flow.SIDES: flowers.append(i)
		else: movable.append(i)
	var drain := -1
	if region == 2 and flowers.size()>=3: sources.append(flowers.pop_back())
	if region in [2,6] and flowers.size()>1: drain=flowers.pop_front()
	var rng := RandomNumberGenerator.new()
	rng.seed = code
	var initial := pipes.duplicate()
	var ice := []
	var special := -1
	var par := 0
	var all_wet := Flow.trace(pipes,sources[0])
	var pump := -1
	if region in [5,6]:
		# Pick a junction upstream of at least one terminal. Elevated beds require this pump.
		for cell in movable:
			if Flow.joins(pipes[sources[0]],pipes[cell],direction(sources[0],cell)):
				pump = cell
				break
		if pump<0: pump=movable[0]
	for cell in movable:
		var turns := rng.randi_range(0,3)
		if id in [0,1,2]:
			turns = 0
			if cell in [[7,11,12,18],[2,6,7,11,13,15,16,17,22],[1,3,5,6,7,8,10,12,14,16,17,18,19,23]][id]:
				turns=1 if id==0 or pipes[cell] in [5,10] else 3-int(cell)%3
		if region==3 and ice.size()<2 and cell%2==0:
			ice.append(cell)
		if turns>0 and pipes[cell] in [5,10]: turns=1
		for j in (4-turns)%4: initial[cell]=Flow.turn(initial[cell])
		par+=turns
	if region==4: special=flowers.back()
	var level := {"title":NAMES[id%10] if id>=0 else "Wild garden","id":id,
		"spring":sources[0],"sources":sources,"flowers":flowers,"movable":movable,
		"drain":drain,"ice":ice,"mushroom":special,"pump":pump,"region":region,
		"initial":initial,"layout":pipes,"par":par+ice.size()+int(special>=0)+int(pump>=0)}
	assert(all_wet.count(true)==Flow.COUNT-pipes.count(0))
	if Flow.state(level,initial,[],true,true).done:
		# A small custom plot may have rolled an already connected network.
		initial = pipes.duplicate()
		level.initial = initial
		level.par = ice.size()+int(special>=0)+int(pump>=0)
		for cell in movable:
			for n in 3: initial[cell]=Flow.turn(initial[cell])
			level.par+=1
			if not Flow.state(level,initial,[],true,true).done: break
	return level

static func direction(a: int,b: int) -> int:
	for side in Flow.SIDES:
		if Flow.neighbor(a,side)==b: return side
	return 0

static func generated(code: int, season:=0) -> Dictionary:
	# Grow a seeded tree from a border spring. Every branch starts on the tree.
	var rng := RandomNumberGenerator.new()
	rng.seed = code
	var paths := [[10,11]]
	var used := [10,11]
	while used.size()<18:
		var edges := []
		for cell in used:
			if cell==10: continue
			for side in Flow.SIDES:
				var other := Flow.neighbor(cell,side)
				if other>=0 and other not in used: edges.append([cell,other])
		if edges.is_empty(): break
		var edge: Array=edges[rng.randi_range(0,edges.size()-1)]
		paths.append(edge)
		used.append(edge[1])
	# Autumn needs at least one bed in addition to the storm drain and extra spring.
	var layout := from_paths(paths,season,code)
	if season==2 and (layout.sources.size()<2 or layout.drain<0):
		return from_paths(PLANS[1],2,code)
	return layout

static func valid_trail(trail: Array) -> bool:
	if trail.size()<3 or trail.size()>25: return false
	var seen := []
	for cell in trail:
		if typeof(cell)!=TYPE_INT or cell<0 or cell>=25 or cell in seen: return false
		if seen.size() and direction(seen.back(),cell)==0: return false
		seen.append(cell)
	return true
