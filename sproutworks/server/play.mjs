import {spawn} from 'node:child_process'
import {godot,root} from './inspect.mjs'
spawn(godot,['--path',root+'game'],{stdio:'inherit'}).on('exit',code=>process.exitCode=code??1)
