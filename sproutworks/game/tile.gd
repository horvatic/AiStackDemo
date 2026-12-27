extends Button

const Flow = preload("res://flow.gd")
const DIR := [Vector2.UP, Vector2.RIGHT, Vector2.DOWN, Vector2.LEFT]
const CENTER := Vector2(50,50)
var motion := true
var contrast := false
var frozen := false
var pump := false
var season := 0
var clock := 0.0
var growth := 1.0
var arrival := 0.0
var ornament := -1
var mask := 0
var wet := false
var kind := ""
var index := 0

func configure(cell: int, level: Dictionary) -> void:
	index = cell
	kind = "Pipe"
	season=level.region
	pump=cell==level.pump
	if cell==level.drain:
		kind="Drain"
	elif cell==level.mushroom:
		kind="Mushroom"
	elif cell in level.sources:
		kind = "Spring"
	elif cell in level.flowers:
		kind = "Flower"
	elif level.layout[cell] == 0:
		kind = "Grass"
	disabled = cell not in level.movable
	focus_mode = FOCUS_NONE if disabled else FOCUS_ALL
	mouse_default_cursor_shape = CURSOR_ARROW if disabled else CURSOR_POINTING_HAND
	for state in ["normal","hover","pressed","disabled","focus","hover_pressed"]:
		add_theme_stylebox_override(state, StyleBoxEmpty.new())

func _process(delta: float) -> void:
	if motion and wet:
		clock+=delta
		arrival=maxf(arrival-delta,0)
		if arrival<=0: growth=minf(1.0,growth+delta*3.6)
		queue_redraw()

func refresh(value: int, watered: bool, depth := 0) -> void:
	if watered and not wet and motion:
		growth=0
		arrival=depth*0.045
	if not motion or not watered:
		growth=1
		arrival=0
	mask = value
	wet = watered
	var openings := PackedStringArray()
	for i in 4:
		if mask & Flow.SIDES[i]:
			openings.append(Flow.NAMES[i])
	var title := kind
	if pump: title="Pump"
	if frozen: title="Frozen"
	var status := ("Wet" if wet else "Dry")
	tooltip_text = "" if mask == 0 else "%s · %s · %s" % [title,status,", ".join(openings)]
	accessibility_name = tooltip_text
	queue_redraw()

func leaf(p: Vector2, angle: float, length: float, color: Color) -> void:
	var points := PackedVector2Array()
	for j in 16:
		var t := TAU * j / 16
		points.append(p + Vector2(cos(t)*length*0.44, sin(t)*length).rotated(angle))
	draw_colored_polygon(points,color)

func flower() -> void:
	draw_line(Vector2(50,71),Vector2(50,31),Color("35643e"),5,true)
	leaf(Vector2(37,53),-0.9,16,Color("457841"))
	leaf(Vector2(63,48),0.9,16,Color("548748"))
	if wet:
		var petal := Color(["ff9981","e5a3d3","ffd86e","c3a0ff","ffa04c","8bdade","ea646a"][season])
		for i in 7:
			var p := Vector2(50,31)+Vector2(14,0).rotated(i*TAU/7)
			draw_circle(p,10,Color("da694a"),true,-1,true)
			draw_circle(p,8,petal,true,-1,true)
		draw_circle(Vector2(50,31),10,Color("ffe381"),true,-1,true)
	else:
		leaf(Vector2(50,31),0,15,Color("86a451"))
	draw_colored_polygon(PackedVector2Array([Vector2(28,65),Vector2(72,65),Vector2(65,90),Vector2(35,90)]),Color("bd643d"))
	draw_rect(Rect2(25,61,50,10),Color("ed9562"))

func _draw() -> void:
	var bg := Color(["d6e6b9","f6dfae","afdcc3","e0f0f3","b8b0ce","edd6ba","c7cfe3"][season])
	if index%2: bg=bg.darkened(0.06)
	if contrast: bg=Color("fff8d6") if index%2 else Color("f4e9c4")
	draw_rect(Rect2(0,0,100,100), Color("f2f1b6") if is_hovered() and not disabled else bg)
	if ornament>=0:
		if ornament<7:
			season=ornament
			flower()
		elif ornament==7:
			for i in 4:
				draw_circle(Vector2(32+i*12,55+sin(i*4)*12),15,Color("798780"),true,-1,true)
		elif ornament==8:
			draw_rect(Rect2(47,23,6,56),Color("744735"))
			draw_circle(CENTER,21,Color("f88145"))
			draw_circle(CENTER,15,Color("ffda66"))
		else:
			draw_circle(CENTER,36,Color("698878"))
			draw_circle(CENTER,30,Color("5aaed1"))
			draw_circle(Vector2(38,42),12,Color("87c064"))
			draw_circle(Vector2(61,59),8,Color("ffeece"))
	elif not mask:
		var pivot := Vector2(48+sin(index)*14,49+cos(index*3)*14)
		leaf(pivot+Vector2(-6,0),-0.7,10,Color("aec58f"))
		leaf(pivot+Vector2(7,0),0.7,10,Color("a0bb7d"))
		if index%3 == 0:
			draw_circle(Vector2(74,76),4,Color("f8f5bf"))
			draw_circle(Vector2(65,82),2,Color("f8f5bf"))
	if has_focus():
		draw_rect(Rect2(3,3,94,94),Color("1d6049"),false,4)
	if ornament>=0 or not mask: return
	var flowing := wet and arrival<=0
	var water := Color("0470a5") if contrast else Color("37a6bf")
	var colors := [Color("47634f"), Color("fbf3df"), water if flowing else Color("c4c6b0")]
	for layer in 3:
		var width: float = [32.0,25.0,15.0][layer]
		draw_circle(CENTER,width/2,colors[layer],true,-1,true)
		for i in 4:
			if mask & Flow.SIDES[i]:
				draw_line(CENTER,CENTER+DIR[i]*50,colors[layer],width,true)
	if flowing:
		for i in 4:
			if mask & Flow.SIDES[i]:
				var d := fmod(clock*30+index*7,42.0)+4 if motion else 27.0
				draw_circle(CENTER+DIR[i]*d,3.2,Color.WHITE,true,-1,true)
	if kind == "Spring":
		draw_circle(CENTER,35,Color("faf9e8"),true,-1,true)
		draw_circle(CENTER,30,Color("2787a4"),true,-1,true)
		draw_colored_polygon(PackedVector2Array([Vector2(50,27),Vector2(36,53),Vector2(64,53)]),Color("d5f7ff"))
		draw_circle(Vector2(50,54),14,Color("d5f7ff"),true,-1,true)
	elif kind=="Drain":
		draw_circle(CENTER,26,Color("32544f"),true,-1,true)
		for j in 3:
			draw_line(Vector2(36,40+j*10),Vector2(64,40+j*10),Color.WHITE,4)
	elif kind=="Mushroom":
		draw_rect(Rect2(43,37,14,44),Color("fff8d7"))
		draw_circle(Vector2(50,38),25,Color("f56c62" if flowing else "938484"))
		for j in 3: draw_circle(Vector2(37+j*12,36+cos(j*3)*5),4,Color.WHITE)
	elif kind == "Flower":
		var scale_factor := 0.64+0.36*growth
		draw_set_transform(Vector2(50,87)*(1-scale_factor),0,Vector2.ONE*scale_factor)
		flower()
		draw_set_transform(Vector2.ZERO,0,Vector2.ONE)
	elif frozen:
		draw_rect(Rect2(12,12,76,76),Color("9bdfeeec"))
		for j in 3:
			var r := Vector2(26,0).rotated(j*PI/3)
			draw_line(CENTER-r,CENTER+r,Color("275c76"),5,true)
	elif pump:
		draw_circle(CENTER,19,Color("bf6542"))
		draw_string(ThemeDB.fallback_font,Vector2(42,59),"P",HORIZONTAL_ALIGNMENT_LEFT,-1,24,Color.WHITE)
	elif wet:
		draw_circle(CENTER,5,Color("cff9ff"),true,-1,true)
	if has_focus():
		draw_rect(Rect2(3,3,94,94),Color("1d6049"),false,4)
