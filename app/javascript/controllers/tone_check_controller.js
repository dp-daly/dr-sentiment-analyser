import { Controller } from "@hotwired/stimulus"
import { env } from "@xenova/transformers"
env.backends = { wasm: true, webgpu: false }
import { pipeline } from "@xenova/transformers"
export default class extends Controller {
  static targets = ["input", "status", "result"]

  classifier = null
  debounce = null

  async connect() {
    this.setStatus("Loading model...")
    try {
      this.classifier = await pipeline(
        "text-classification",
        "Xenova/toxic-bert"
      )

      this.setStatus("Model loaded. Enter text to analyze.")
    } catch (error) {
      console.error(error)
      this.setStatus("Failed to load model")
    }
  }

  disconnect() {
    clearTimeout(this.debounce)
  }

  analyze() {
    clearTimeout(this.debounce)
    const text = this.inputTarget.value.trim()

    if (text.length < 10) {
      this.resultTarget.textContent = ""
      this.resultTarget.className = ""
      return
    }

    this.debounce = setTimeout(() => this.classify(text), 100)
  }

  async classify(text) {
    if (!this.classifier) return
    this.setStatus("Analyzing...")

    const results = await this.classifier(text, { top_k: null })
    this.render(results)

    this.setStatus("")
  }

  render(results) {
    const flagged = results
      .filter(r => r.score >= 0.01)
      .sort((a, b) => b.score - a.score)

    if (flagged.length === 0) {
      this.resultTarget.className = "mt-3 px-4 py-2 rounded border font-medium bg-slate-100 text-slate-800 border-slate-300"
      this.resultTarget.textContent = "Clean — no toxicity detected"
      return
    }

    const summary = flagged
      .map(r => `${r.label.replace(/_/g, " ")} (${Math.round(r.score * 100)})`)
      .join(", ")
    this.resultTarget.className = "mt-3 px-4 py-2 rounded border font-medium bg-slate-100 text-slate-800 border-slate-300"
    this.resultTarget.textContent = `Flagged: ${summary}`
  }

  setStatus(message) {
    this.statusTarget.textContent = message
  }
}