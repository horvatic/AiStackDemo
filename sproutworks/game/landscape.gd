extends Control

const SKY := ["c5e6e3","ffdfac","acdfd6","dfeafa","383a66","f6d4ca","2f3b60"]
const BACK := ["91c5a0","e9ab64","67af95","aec7e4","675f96","dc9794","616c9d"]
const FRONT := ["467c56","bc793d","276958","6787ac","473e76","816680","444a7e"]
var zone := 0
var motion := true
var clock := 0.0

func _process(delta: float) -> void:
	if motion:
		clock+=delta
		queue_redraw()

func hill(base: float, height: float,phase: float,color: Color) -> void:
	var points := PackedVector2Array([Vector2(0,size.y)])
	for i in 81:
		points.append(Vector2(i*size.x/80,base+sin(i*0.087+phase)*height+sin(i*0.17)*4))
	points.append(Vector2(size.x,size.y))
	draw_colored_polygon(points,color)

func _draw() -> void:
	var w := size.x
	var h := size.y
	draw_rect(Rect2(Vector2.ZERO,size),Color(SKY[zone]))
	var night := zone in [4,6]
	draw_circle(Vector2(w*0.76,48),36,Color("fff2b3"),true,-1,true)
	if night: draw_circle(Vector2(w*0.76-13,37),32,Color(SKY[zone]),true,-1,true)
	for i in 4:
		var x := fmod(15+i*123+clock*4,w+110)-50
		for j in 4:
			draw_circle(Vector2(x+j*13,32+i%2*23),8+5*sin(j),Color("ffffff8c"),true,-1,true)
	hill(h-59,18,0,Color(BACK[zone]))
	hill(h-26,14,2,Color(FRONT[zone]))
	for x in [24,55,w-56,w-28]:
		var base := Vector2(x,h-12)
		var c := Color(FRONT[zone]).darkened(0.14)
		draw_line(base,base-Vector2(0,50),c,5)
		if zone==1:
			draw_line(base-Vector2(0,26),base-Vector2(13,39),c,7)
		elif zone==4:
			draw_circle(base-Vector2(0,44),15,Color("ebacb4"))
		else:
			draw_colored_polygon(PackedVector2Array([base-Vector2(17,23),base-Vector2(0,70+x/44),base+Vector2(17,-23)]),c)
	var home := Vector2(w*0.43,h-18)
	draw_rect(Rect2(home.x-48,home.y-52,96,52),Color("e8f4d8"))
	var roof := PackedVector2Array([home+Vector2(-54,-51),home+Vector2(-20,-88),home+Vector2(29,-88),home+Vector2(54,-51)])
	draw_colored_polygon(roof,Color("e57855"))
	for i in 5:
		draw_rect(Rect2(home.x-44+i*18,home.y-47,15,40),Color("72b9b0"))
		draw_line(home+Vector2(-44+i*18,-52),home+Vector2(-19+i*11,-87),Color("ffd598"),2)
	draw_rect(Rect2(home.x-8,home.y-38,17,38),Color("38614d"))
	for i in 32:
		var p := Vector2(fmod(i*71.7,w),h-fmod(i*23,16)-3)
		if zone==2 or zone==3:
			p.y=fmod(i*31.2+clock*(125 if zone==2 else 18),h)
		if zone==2: draw_line(p,p+Vector2(-3,7),Color("e3ffff"),1.5)
		else: draw_circle(p,2.6,Color("ffffff" if zone==3 else ("ffb68d" if i%2 else "fff8b8")))
