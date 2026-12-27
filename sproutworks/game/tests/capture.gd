extends SceneTree
# Capture the immutable opening scene only, with storage and motion disabled.
func _initialize() -> void:
	if not OS.get_cmdline_user_args().has("--fixture"):
		quit(2)
		return
	call_deferred("capture")

func capture() -> void:
	var garden = load("res://garden.tscn").instantiate()
	root.add_child(garden)
	Input.warp_mouse(Vector2(5,5))
	for n in 6: await process_frame
	for item in garden.layer.get_children():
		if item is Label and item.autowrap_mode and item.position.x<550 and item.position.x+item.size.x>550: push_error("Label overflow: "+item.text)
	var begin:=Time.get_ticks_usec()
	for n in 15: await process_frame
	var ms:=(Time.get_ticks_usec()-begin)/15000.0
	await RenderingServer.frame_post_draw
	var img:=root.get_texture().get_image()
	if img.save_png("/tmp/sprout-frame.png")!=OK:
		quit(3)
		return
	var result:={"width":img.get_width(),"height":img.get_height(),"meanFrameMs":ms,"changedPixels":-1}
	if FileAccess.file_exists("/app/reference.png"):
		var before:=Image.load_from_file("/app/reference.png")
		if before.get_size()==img.get_size():
			var diff:=0
			for x in img.get_width():
				for y in img.get_height():
					var a:=img.get_pixel(x,y)
					var b:=before.get_pixel(x,y)
					if absf(a.r-b.r)+absf(a.g-b.g)+absf(a.b-b.b)>0.1: diff+=1
			result.changedPixels=diff
	print("VISUAL ",JSON.stringify(result))
	quit()
