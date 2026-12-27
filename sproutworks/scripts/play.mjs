import {spawn} from 'node:child_process'
import {godot,root} from '../src/api/inspect.js'
spawn(godot,['--path',root+'game'],{stdio:'inherit'}).on('exit',code=>process.exitCode=code??1)
