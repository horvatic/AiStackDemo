extends RefCounted
const Flow = preload("res://flow.gd")
var level: Dictionary
var pipes: Array
var ice: Array
var shade := false
var valve := false
var turns := 0
var past := []
var future := []

func start(layout: Dictionary) -> void:
	level=layout
	pipes=level.initial.duplicate()
	ice=level.ice.duplicate()
	shade=false
	valve=false
	turns=0
	past.clear()
	future.clear()

func state() -> Dictionary:
	return Flow.state(level,pipes,ice,shade,valve)

func snapshot() -> Array:
	return [pipes.duplicate(),ice.duplicate(),shade,valve,turns]

func restore(s: Array) -> bool:
	if s.size()!=5 or not s[0] is Array or s[0].size()!=25 or not s[1] is Array: return false
	if not s[2] is bool or not s[3] is bool or not s[4] is int or s[4]<0: return false
	for cell in s[1]:
		if cell not in level.ice: return false
	for i in 25:
		var shape: int = level.initial[i]
		var valid: bool = s[0][i]==shape
		if i in level.movable:
			for n in 3:
				shape=Flow.turn(shape)
				if shape==s[0][i]: valid=true
		if not valid: return false
	pipes=s[0].duplicate()
	ice=s[1].duplicate()
	shade=s[2]
	valve=s[3]
	turns=s[4]
	return true

func record() -> void:
	past.append(snapshot())
	if past.size()>128: past.pop_front()
	future.clear()
	turns+=1

func press(cell: int) -> void:
	if cell not in level.movable: return
	record()
	if cell in ice: ice.erase(cell)
	else: pipes[cell]=Flow.turn(pipes[cell])

func switch() -> void:
	if level.mushroom<0 and level.pump<0: return
	record()
	if level.mushroom>=0: shade=not shade
	else: valve=not valve

func rewind(redo: bool) -> void:
	var src := future if redo else past
	if src.is_empty(): return
	var dst := past if redo else future
	dst.append(snapshot())
	restore(src.pop_back())
