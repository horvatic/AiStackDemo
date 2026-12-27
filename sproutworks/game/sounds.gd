extends AudioStreamPlayer
# Short, non-musical interaction sounds generated locally in memory.
var samples := {}
func cue(name: String) -> void:
	if not samples.has(name):
		var rng := RandomNumberGenerator.new()
		rng.seed=5
		var data := PackedByteArray()
		var length := 0.32 if name=="bloom" else 0.10
		var phase := 0.0
		for i in int(22050*length):
			var t := i/22050.0
			var k := t/length
			phase+=TAU*(320.0+1050*k*k)/22050
			var signal_value := sin(phase) if name=="bloom" else rng.randf_range(-1,1)*0.36
			var v := int(7500*signal_value*pow(1.0-k,3)*minf(t*400,1.0))
			data.append(v&255)
			data.append((v>>8)&255)
		var clip := AudioStreamWAV.new()
		clip.format=AudioStreamWAV.FORMAT_16_BITS
		clip.mix_rate=22050
		clip.data=data
		samples[name]=clip
	stream=samples[name]
	play()
