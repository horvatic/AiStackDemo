extends Control
const Levels = preload("res://levels.gd")
const Tile = preload("res://tile.gd")
const Profile = preload("res://profile.gd")
const RoundData = preload("res://round.gd")
const Landscape = preload("res://landscape.gd")
const Sounds = preload("res://sounds.gd")
const INK := Color("194c3e")
const PAPER := Color("fffef4")
const RUST := Color("954621")
const TIPS := [
	"Match open pipe ends to carry water from the spring to every flower.",
	"Water is scarce. Feed every plant without leaving open ends on any wet pipe.",
	"Two springs feed the beds. Water the plants and connect the striped storm drain.",
	"Snow has frozen two pipes. Tap the snowflakes to thaw them, then rotate as usual.",
	"The mushroom needs darkness. Close the shade and bring water to every plant.",
	"Feed the P tile and open its valve. Seal leaks to keep enough pressure for the high beds.",
	"Power the pump, water every bed and return water to the striped inlet without leaks."
]

var profile := Profile.new()
var run := RoundData.new()
var sound := Sounds.new()
var layer := Control.new()
var mode := ""
var key := ""
var campaign := 0
var page := 0

var selection := 0
var route := []
var report_label: Label
var tiles := []
var status: Label
var counter: Label
var hint: Label
var purse: Label
var advance: Button
var undo: Button
var redo: Button
var special: Button
var data_field: LineEdit
var seasonal := 0
var fixed_fixture := false
var daily_date := ""
var board_key := ""

func box(color: Color, radius := 14) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color=color
	style.set_corner_radius_all(radius)
	return style

func label(words: String,x: int,y: int,sz: int,color:=INK,bold:=false,width:=0) -> Label:
	var item:=Label.new()
	item.position=Vector2(x,y)
	item.add_theme_font_size_override("font_size",sz)
	item.add_theme_color_override("font_color",color)
	if width>0:
		item.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		item.size.x=width
	if bold:
		item.add_theme_constant_override("outline_size",1)
		item.add_theme_color_override("font_outline_color",color)
	layer.add_child(item)
	item.text=words
	if width>0: item.size.x=width
	return item

func style(btn: Button,active: bool) -> void:
	btn.add_theme_stylebox_override("normal",box(INK if active else Color("e0ebd9")))
	btn.add_theme_stylebox_override("hover",box(Color("36735a") if active else Color("ccdfba")))
	btn.add_theme_stylebox_override("pressed",box(Color("598469")))
	btn.add_theme_stylebox_override("disabled",box(Color("e7e9df")))
	btn.add_theme_color_override("font_disabled_color",Color("697769"))
	for state in ["font_color","font_hover_color","font_focus_color"]:
		btn.add_theme_color_override(state,PAPER if active else INK)
	var outline := box(Color.TRANSPARENT)
	outline.set_border_width_all(4)
	outline.border_color=Color("e8843d")
	btn.add_theme_stylebox_override("focus",outline)

func button(words: String,x: int,y: int,w: int,h: int,action: Callable,active:=false,sz:=17) -> Button:
	var b:=Button.new()
	b.text=words
	b.position=Vector2(x,y)
	b.size=Vector2(w,h)
	b.mouse_default_cursor_shape=CURSOR_POINTING_HAND
	b.add_theme_font_size_override("font_size",sz)
	b.pressed.connect(action)
	style(b,active)
	layer.add_child(b)
	return b

func _draw() -> void:
	draw_rect(Rect2(0,0,1200,800),Color("f6f6eb"))
	draw_rect(Rect2(0,0,1200,84),PAPER)
	draw_line(Vector2(0,84),Vector2(1200,84),Color("d8dfcb"),2)
	draw_line(Vector2(54,59),Vector2(54,35),INK,4)
	draw_circle(Vector2(64,32),11,INK)
	draw_circle(Vector2(45,38),9,Color("699351"))
	if mode in ["play","editor","plots"]:
		draw_style_box(box(Color("dbe2cd"),28),Rect2(563,116,574,657))
		draw_style_box(box(PAPER,28),Rect2(563,109,574,657))
		draw_style_box(box(Color("577953"),6),Rect2(596,182,508,508))

func _ready() -> void:
	add_child(sound)
	add_child(layer)
	layer.size=size
	fixed_fixture=OS.get_cmdline_user_args().has("--fixture")
	if not fixed_fixture: profile.open()
	if fixed_fixture: profile.motion=false
	campaign=clampi(int(profile.cfg.get_value("garden","current",0)),0,69)
	if not profile.available(campaign): campaign=0
	play_stage(campaign)

func save() -> void:
	if not fixed_fixture and not profile.store():
		push_warning("Local progress could not be saved.")

func screen(name_of_view: String) -> void:
	mode=name_of_view
	for child in layer.get_children():
		layer.remove_child(child)
		child.queue_free()
	tiles.clear()
	label("Sproutworks",87,20,29,INK,true)
	button("Trail",310,20,105,44,worlds,mode=="map")
	button("Daily",425,20,105,44,daily,mode=="daily")
	button("Garden",540,20,109,44,plots,mode=="plots")
	button("Create",659,20,109,44,editor,mode=="editor")
	button("Options",778,20,111,44,options,mode=="options")
	purse=label("",912,29,17,RUST,true)
	update_purse()
	queue_redraw()

func update_purse() -> void:
	purse.text="%d  stars   ·   %d  seeds" % [profile.total(),profile.seeds]

func panorama(region: int,x:=66,y:=135,w:=433,h:=162) -> void:
	var art:=Landscape.new()
	art.zone=region
	art.position=Vector2(x,y)
	art.size=Vector2(w,h)
	art.clip_contents=true
	art.motion=profile.motion
	art.mouse_filter=Control.MOUSE_FILTER_IGNORE
	layer.add_child(art)

func region_name(i: int) -> String:
	return Levels.REGIONS[i]

func make_grid(on_press: Callable) -> void:
	for i in 25:
		var tile:=Tile.new()
		tile.motion=profile.motion
		tile.contrast=profile.contrast
		tile.position=Vector2(600+100*(i%5),186+100*floori(i/5.0))
		tile.size=Vector2(100,100)
		tile.pressed.connect(on_press.bind(i))
		layer.add_child(tile)
		tiles.append(tile)

func play_stage(id: int) -> void:
	if not profile.available(id): return
	campaign=id
	page=floori(id/10.0)
	profile.cfg.set_value("garden","current",id)
	begin(Levels.build(id),"stage"+str(id))

func begin(level: Dictionary,slot: String) -> void:
	key=slot
	run.start(level)
	var cfg:=profile.cfg
	if cfg.get_value(key,"version",[])==level.initial:
		run.restore(cfg.get_value(key,"state",[]))
	elif level.id in [0,1,2] and cfg.get_value(level.title,"initial",[])==level.initial:
		run.restore([cfg.get_value(level.title,"pipes",[]),[],false,false,cfg.get_value(level.title,"turns",0)])
	show_play()

func show_play() -> void:
	screen("play")
	var l:=run.level
	var zone: int=l.region
	panorama(zone)
	var subtitle:=region_name(zone).to_upper()
	var title:="Free play"
	if l.id>=0:
		subtitle+="    /    %02d  ·  10" % (l.id%10+1)
		title=l.title
	elif key.begins_with("day"): title="Daily bloom"
	elif key=="custom": title="Your creation"
	elif key.begins_with("wild"):
		subtitle=["SPRING  /  MILD","SUMMER  /  DROUGHT","AUTUMN  /  RAIN","WINTER  /  FROST"][seasonal]
	label(subtitle,66,325,16,RUST,true)
	label(title,64,356,43,INK,true)
	label(TIPS[zone],66,427,19,INK,false,437)
	label("THREE STARS    ·    %d turns" % l.par,66,533,16,RUST,true)
	hint=label("",66,572,17,INK,false,434)
	advance=button("",66,637,432,55,proceed,true)
	button("All stages",66,707,210,45,worlds)
	button("Free play",287,707,211,45,free_play)
	status=label("",600,134,20,INK,true)
	counter=label("",951,136,17)
	make_grid(rotate_pipe)
	for i in 25: tiles[i].configure(i,l)
	undo=button("Undo",600,701,116,45,history.bind(false))
	redo=button("Redo",727,701,116,45,history.bind(true))
	button("Reset",854,701,116,45,reset)
	button("Help",981,701,119,45,help_view)
	special=button("",66,637,432,55,activate,true)
	render_board()

func rotate_pipe(i: int) -> void:
	run.press(i)
	render_board(true)

func activate() -> void:
	run.switch()
	render_board(true)

func history(forward: bool) -> void:
	run.rewind(forward)
	render_board()

func reset() -> void:
	run.start(run.level)
	render_board()

func render_board(clicked:=false) -> void:
	var l:=run.level
	var s:=run.state()
	for i in 25:
		tiles[i].frozen=i in run.ice
		tiles[i].refresh(run.pipes[i],s.bloom[i],s.distance[i])
	undo.disabled=run.past.is_empty()
	redo.disabled=run.future.is_empty()
	status.text="%d / %d   watered" % [s.flowers,l.flowers.size()]
	counter.text=str(run.turns)+(" turn" if run.turns==1 else " turns")
	advance.visible=s.done
	special.visible=not s.done and (l.pump>=0 or l.mushroom>=0)
	if l.pump>=0:
		special.text="Close valve" if run.valve else "Open pump valve"
	else:
		special.text="Raise shade" if run.shade else "Lower shade"
	hint.text="Click a pipe or use Tab and Enter. Follow the moving droplets."
	if not profile.motion and not fixed_fixture: hint.text="Click a pipe or use Tab and Enter. White dots mark flowing water."
	if l.region in [1,6]:
		hint.text="Open ends"+": "+str(s.leaks)
	if l.drain>=0:
		hint.text=(hint.text+"   ·   " if l.region==6 else "")+"Drain"+(" fed" if s.drained else " dry")
	if l.pump>=0:
		hint.text=(hint.text+"   ·   " if l.region==6 else "")+"Pressure: "+str(s.pressure)+"/3"
	if l.region==3: hint.text="Frozen tiles"+": "+str(run.ice.size())
	if l.mushroom>=0: hint.text="Night" if run.shade else "Daylight"
	if s.done:
		var gain:=profile.award(key,l.id,run.turns,l.par)
		var rank:=3 if run.turns<=l.par else (2 if run.turns<=l.par+4 else 1)
		hint.text="Full bloom!"+"   "+str(rank)+" / 3 "+"stars"
		if gain: hint.text+="   ·   +"+str(gain)+" "+"seeds"
		advance.text="Next stage"
		if l.id==69: advance.text="Visit your garden"
		if key=="custom": advance.text="Back to editor"
		if key.begins_with("day"): advance.text="See daily rankings"
		if key.begins_with("wild"): advance.text="New puzzle"
	if clicked and profile.sound: sound.cue("bloom" if s.done else "tap")
	update_purse()
	if not key.begins_with("wild"):
		profile.cfg.set_value(key,"version",l.initial)
		profile.cfg.set_value(key,"state",run.snapshot())
	save()

func proceed() -> void:
	if key=="custom": editor()
	elif key.begins_with("day"): daily()
	elif key.begins_with("wild"): free_play()
	elif campaign==69: plots()
	else: play_stage(campaign+1)

func worlds() -> void:
	screen("map")
	label("The garden trail",66,124,40,INK,true)
	for i in 7:
		var b:=button("%02d     %s" % [i+1,region_name(i)],66,207+i*65,377,54,select_page.bind(i),page==i)
		b.tooltip_text=TIPS[i]
	panorama(page,488,126,643,184)
	label(region_name(page),488,326,32,INK,true)
	label(TIPS[page],488,382,18,INK,false,644)
	for i in 10:
		var id:=page*10+i
		var value: int=profile.stars.get(id,0)
		var caption:="%02d" % (i+1)
		if value>0: caption+="\n"+str(value)+(" star" if value==1 else " stars")
		elif not profile.available(id): caption+="\n—"
		var b:=button(caption,488+(i%5)*130,470+floori(i/5.0)*89,118,77,play_stage.bind(id),id==campaign,19)
		b.disabled=not profile.available(id)
	label("Clear a stage to unlock the next.",488,660,17)
	button("Resume",65,698,183,52,show_play,true)
	button("Free play",259,698,183,52,free_play)

func select_page(i: int) -> void:
	page=i
	worlds()

func free_play() -> void:
	var code:=randi_range(10000,2000000000)
	seasonal=(seasonal+1)%4
	begin(Levels.generated(code,seasonal),"wild"+str(code))

func return_button() -> void:
	button("Resume puzzle",66,700,314,52,show_play,true)

func help_view() -> void:
	screen("help")
	label("How to grow",66,130,42,INK,true)
	var copy:=["Follow the water","Select a pipe to turn it clockwise. Openings must face each other. The water drop is a spring. Each watered bud opens into a flower.",
	"Make every drop count","Meet the target to earn three stars. Up to four extra turns earn two. Every clear earns at least one star, with no timer.",
	"Grow your collection","First clears give three seeds, plus one for each extra campaign star. Place plants and decorations in Garden. Removing one returns its seed.",
	"Make it yours","Use Tab and Enter or a pointer. Undo and Redo keep 128 changes in this session. Reset restarts the board and keeps earned rewards."]
	for i in 4:
		var x:=66+(i%2)*555
		var y:=236+floori(i/2.0)*212
		label(copy[i*2],x,y,25,INK,true)
		label(copy[i*2+1],x,y+49,20,INK,false,492)
	return_button()

func toggle_option(property: String) -> void:
	profile.set(property,not profile.get(property))
	save()
	options()

func options() -> void:
	screen("options")
	label("Make it yours",66,131,39,INK,true)
	var names:=["Sound effects","Motion","High contrast"]
	var properties:=["sound","motion","contrast"]
	for i in properties.size():
		var on: bool=profile.get(properties[i])
		button(names[i]+"    ·    "+("On" if on else "Off"),66,221+i*73,408,60,toggle_option.bind(properties[i]),on)
	label("Achievements",560,146,30,INK,true)
	var awards:=["First bloom","A three-star stage","Daily gardener","Five garden plots","Level designer","All 70 stages"]
	for i in 6:
		var done: bool=profile.badges()[i]
		label(awards[i]+("    ·    Earned" if done else "    ·    Locked"),562,226+54*i,20,INK if done else Color("657268"))
	button("How to play",66,536,408,55,help_view)
	return_button()

func plots() -> void:
	screen("plots")
	label("My garden",65,134,38,INK,true)
	label("Choose a variety, then a plot. Each costs one seed. Clear a plot for a refund. Unlock another variety every three stages.",66,199,18,INK,false,430)
	var names:=["Poppy","Cosmos","Daisy","Aster","Lily","Iris","Rose","Stone","Lantern","Pond"]
	for i in 10:
		var locked:=profile.stars.size()<3*i
		var text: String=names[i] if not locked else names[i]+"  ·  "+str(i*3)
		var b:=button(text,66+(i%2)*215,340+floori(i/2.0)*56,205,47,select_item.bind(i),selection==i)
		b.disabled=locked
	button("Clear plot",66,625,420,49,select_item.bind(-1),selection==-1)
	return_button()
	label("Botanical collection",600,134,21,INK,true)
	make_grid(place)
	var grid:=Levels.build(0)
	for i in 25:
		var t: Button=tiles[i]
		t.configure(i,grid)
		t.disabled=false
		t.focus_mode=FOCUS_ALL
		t.mouse_default_cursor_shape=CURSOR_POINTING_HAND
		t.ornament=profile.plots.get(i,-1)
		t.wet=true
		t.motion=false
		t.accessibility_name="Plot "+str(i+1)
	report_label=label("Each number marks stages needed.",600,707,16)

func select_item(i: int) -> void:
	selection=i
	plots()

func place(i: int) -> void:
	if profile.place(i,selection):
		tiles[i].ornament=selection
		tiles[i].queue_redraw()
		if profile.sound: sound.cue("bloom")
		update_purse()
		save()
		report_label.text="Garden saved"
	else: report_label.text="Earn more seeds by completing puzzles."

func field(x: int,y: int,w: int,placeholder: String,limit: int) -> LineEdit:
	var line:=LineEdit.new()
	line.position=Vector2(x,y)
	line.size=Vector2(w,50)
	line.placeholder_text=placeholder
	line.max_length=limit
	line.add_theme_font_size_override("font_size",18)
	var background:=box(PAPER,10)
	background.set_content_margin_all(10)
	background.set_border_width_all(2)
	background.border_color=Color("95ae8c")
	line.add_theme_stylebox_override("normal",background)
	line.add_theme_color_override("font_color",INK)
	line.add_theme_color_override("font_placeholder_color",Color("557263"))
	line.add_theme_color_override("caret_color",INK)
	line.accessibility_name=placeholder
	layer.add_child(line)
	return line

func editor() -> void:
	screen("editor")
	label("Build a level",66,137,38,INK,true)
	label("Draw a trail by picking adjacent cells. Start with a spring and end at a flower. Tap the last cell to undo. Test shuffles the pipes.",66,210,18,INK,false,427)
	label("Share code  ·  copy or paste",66,371,16,RUST,true)
	data_field=field(66,408,430,"ABC…",25)
	button("Import",66,472,206,48,import_route)
	button("Clear",284,472,212,48,clear_route)
	button("Save & test",66,550,430,56,test_route,true)
	button("Load saved design",66,616,430,48,load_route)
	return_button()
	label("Level editor",600,134,22,INK,true)
	report_label=label("",600,705,16,INK,false,498)
	make_grid(edit_cell)
	for i in 25:
		tiles[i].configure(i,Levels.build(0))
		tiles[i].disabled=false
		tiles[i].focus_mode=FOCUS_ALL
		tiles[i].mouse_default_cursor_shape=CURSOR_POINTING_HAND
	draw_route()

func load_route() -> void:
	route=profile.trail.duplicate()
	draw_route()

func clear_route() -> void:
	route=[]
	draw_route()

func import_route() -> void:
	var imported:=[]
	for letter in data_field.text.strip_edges().to_upper():
		imported.append(letter.unicode_at(0)-65)
	if not Levels.valid_trail(imported):
		report_label.text="Use 3–25 adjacent, unique cells (A–Y)."
		return
	route=imported
	draw_route()

func edit_cell(i: int) -> void:
	if route.size() and route.back()==i: route.pop_back()
	elif i not in route and (route.is_empty() or Levels.direction(route.back(),i)!=0): route.append(i)
	else:
		report_label.text="Pick an unused neighbor of the last cell."
		return
	draw_route()

func draw_route() -> void:
	data_field.text=""
	for i in route: data_field.text+=String.chr(65+i)
	for i in 25:
		var k:=route.find(i)
		var m:=0
		if k>=0:
			if k>0: m|=Levels.direction(i,route[k-1])
			if k<route.size()-1: m|=Levels.direction(i,route[k+1])
			if route.size()==1: m=2
		tiles[i].kind="Spring" if k==0 else ("Flower" if k==route.size()-1 else "Pipe")
		tiles[i].refresh(m,k>=0)
		tiles[i].accessibility_name=String.chr(65+i)
	report_label.text="At least three cells. Share the code with a friend."

func test_route() -> void:
	if not Levels.valid_trail(route):
		report_label.text="Add at least three adjacent cells."
		return
	profile.trail=route.duplicate()
	save()
	begin(Levels.from_paths([route],0,391),"custom")

func daily() -> void:
	screen("daily")
	daily_date=Time.get_date_string_from_system(true)
	board_key="day"+daily_date
	panorama(0)
	label("Daily bloom",66,329,39,INK,true)
	label(daily_date+"   UTC",66,399,19,RUST,true)
	label("A fresh puzzle at midnight UTC. Finish in fewer turns to climb this server’s board. Only your chosen nickname and score are shared when you post.",66,453,18,INK,false,429)
	button("Open daily puzzle",66,613,423,57,play_daily,true)
	return_button()
	label("Daily standings",575,132,32,INK,true)
	report_label=label("",575,198,18,INK,false,525)
	data_field=field(575,611,273,"Nickname",14)
	var post:=button("Post score",862,611,217,50,post_score)
	post.disabled=not profile.best.has(board_key)
	var best:=str(profile.best.get(board_key,"—"))
	label("Your best"+"   ·   "+best,575,691,18,RUST,true)
	request_scores(false)

func play_daily() -> void:
	begin(Levels.generated(int(daily_date.replace("-",""))),board_key)

func post_score() -> void:
	request_scores(true)

func request_scores(post: bool) -> void:
	if not OS.has_feature("web"):
		report_label.text="Standings are available in the Docker web edition."
		return
	var url: String=JavaScriptBridge.get_interface("window").location.origin+"/scores"
	var req:=HTTPRequest.new()
	req.timeout=6
	layer.add_child(req)
	req.request_completed.connect(func(_result,code,_headers,body):
		req.queue_free()
		if code!=200:
			report_label.text="Use 2–14 letters, numbers or spaces. Check the date and connection."
			return
		var rows=JSON.parse_string(body.get_string_from_utf8())
		if not rows is Array: return
		report_label.text="Be the first to post a score." if rows.is_empty() else ""
		for i in rows.size():
			report_label.text+="%02d     %s     ·     %d %s\n" % [i+1,rows[i].name,rows[i].turns,"turns"]
	)
	if post:
		req.request(url,["Content-Type: application/json"],HTTPClient.METHOD_POST,JSON.stringify({"name":data_field.text.strip_edges(),"turns":profile.best[board_key],"day":daily_date}))
	else: req.request(url)
