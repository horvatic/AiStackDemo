extends RefCounted

const SIZE := 5
const COUNT := SIZE * SIZE
const SIDES := [1, 2, 4, 8] # North, east, south, west
const NAMES := ["north", "east", "south", "west"]

static func turn(mask: int) -> int:
	return ((mask << 1) | (mask >> 3)) & 15

static func opposite(side: int) -> int:
	return ((side << 2) | (side >> 2)) & 15

static func joins(a: int, b: int, side: int) -> bool:
	return (a & side) != 0 and (b & opposite(side)) != 0

static func neighbor(cell: int, side: int) -> int:
	match side:
		1: return cell - SIZE if cell >= SIZE else -1
		2: return cell + 1 if cell % SIZE != SIZE - 1 else -1
		4: return cell + SIZE if cell < COUNT - SIZE else -1
		8: return cell - 1 if cell % SIZE != 0 else -1
	return -1

static func trace(pipes: Array, spring: int) -> Array:
	var wet := []
	wet.resize(COUNT)
	wet.fill(false)
	wet[spring] = true
	var pending := [spring]
	while not pending.is_empty():
		var cell: int = pending.pop_back()
		for side in SIDES:
			var other := neighbor(cell, side)
			if other >= 0 and not wet[other] and joins(pipes[cell], pipes[other], side):
				wet[other] = true
				pending.append(other)
	return wet

static func state(level: Dictionary, pipes: Array, ice: Array, shade: bool, valve: bool) -> Dictionary:
	var active := pipes.duplicate()
	for cell in ice: active[cell]=0
	if level.pump>=0 and not valve: active[level.pump]=0
	var wet := []
	wet.resize(COUNT)
	wet.fill(false)
	var distance := []
	distance.resize(COUNT)
	distance.fill(-1)
	var pending: Array = level.sources.duplicate()
	for s in pending:
		wet[s]=true
		distance[s]=0
	var leaks := 0
	while pending.size():
		var cell: int=pending.pop_front()
		for side in SIDES:
			if not (active[cell]&side): continue
			var other := neighbor(cell,side)
			if other<0 or not joins(active[cell],active[other],side):
				leaks+=1
			elif not wet[other]:
				pending.append(other)
				wet[other]=true
				distance[other]=distance[cell]+1
	# Each exposed opening on a live pipe drops the head by one unit.
	var pressure := 3 if level.pump<0 else (maxi(0,3-leaks) if valve and wet[level.pump] else 0)
	var pumped: bool = pressure>=2
	var drained: bool = level.drain<0 or wet[level.drain]
	var flowers := 0
	var bloom := wet.duplicate()
	for f in level.flowers:
		bloom[f]=wet[f] and (f!=level.mushroom or shade) and pumped
		if bloom[f]: flowers+=1
	var done: bool = flowers==level.flowers.size() and drained and ice.is_empty()
	if level.region in [1,6]: done=done and leaks==0
	return {"wet":wet,"distance":distance,"bloom":bloom,"flowers":flowers,"leaks":leaks,
		"drained":drained,"pressure":pressure,"pumped":pumped,"done":done}
