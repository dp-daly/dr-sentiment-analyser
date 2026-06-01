# Pin npm packages by running ./bin/importmap

pin "application"
pin "@hotwired/turbo-rails", to: "turbo.min.js"
pin "@hotwired/stimulus", to: "stimulus.min.js"
pin "@hotwired/stimulus-loading", to: "stimulus-loading.js"
pin_all_from "app/javascript/controllers", under: "controllers"
# pin "@huggingface/transformers", to: "@huggingface--transformers.js" # @4.2.0
# pin "onnxruntime-common" # @1.26.0
# pin "onnxruntime-web/webgpu", to: "onnxruntime-web--webgpu.js" # @1.26.0
pin "@xenova/transformers", to: "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js"
pin "onnxruntime-web", to: "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/ort.min.js"
