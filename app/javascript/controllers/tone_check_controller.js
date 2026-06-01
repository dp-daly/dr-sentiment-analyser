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
        "Xenova/distilbert-base-uncased-finetuned-sst-2-english"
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

    const [result] = await this.classifier(text)
    this.renderSentiment(result)

    this.setStatus("")
  }

  renderSentiment({ label, score }) {
    const isPositive = label === "POSITIVE"
    const tone = isPositive ? "Positive" : "Negative"
    const pct = Math.round(score * 100)
    const colors = isPositive
      ? "bg-green-100 text-green-800 border-green-300"
      : "bg-red-100 text-red-800 border-red-300"

    this.resultTarget.className = `mt-3 px-4 py-2 rounded border font-medium ${colors}`
    this.resultTarget.textContent = `${tone} — ${pct}% confident`
  }

  setStatus(message) {
    this.statusTarget.textContent = message
  }
}