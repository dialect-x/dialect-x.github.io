import {createCompiler} from './in-memory.mjs'

// Compile and execute only on explicit requests from this page.
let compiler
self.onmessage = async ({data: {path, body}}) => {
  try {
    if (!compiler) {
      const response = await fetch('./compiler.wasm')
      if (!response.ok) throw new Error('Could not load the compiler. Check your connection and try again.')
      const module = await WebAssembly.compile(await response.arrayBuffer())
      compiler = createCompiler(module)
    }
    const {bytes, error} = compiler.compile({[path]: body}, path, 'main')
    if (error) throw new Error(error)
    const instance = new WebAssembly.Instance(new WebAssembly.Module(bytes))
    const main = instance.exports.main
    if (typeof main !== 'function' || main.length) throw new Error('Export a main function with no arguments.')
    const value = main()
    self.postMessage({value: value === undefined ? 'Done' : String(value)})
  } catch (error) {
    const message = error instanceof WebAssembly.CompileError && !compiler
      ? 'This example needs a browser that supports WebAssembly GC.'
      : error.message
    self.postMessage({error: message})
  }
}
