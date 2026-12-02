/* Tiptap (MIT) voor de notities: alles wat app.js nodig heeft komt op window.TT. */
import { Editor, Extension } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { TableKit } from '@tiptap/extension-table'
import { Placeholder } from '@tiptap/extensions'
import { Plugin, PluginKey } from '@tiptap/pm/state'

window.TT = { Editor, Extension, StarterKit, TableKit, Placeholder, Plugin, PluginKey }
