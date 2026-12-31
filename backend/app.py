# import gradio as gr
# import spaces
# import torch

# zero = torch.Tensor([0]).cuda()
# print(zero.device) # <-- 'cpu' 🤔

# @spaces.GPU
# def greet(n):
#     print(zero.device) # <-- 'cuda:0' 🤗
#     return f"Hello {zero + n} Tensor"

# demo = gr.Interface(fn=greet, inputs=gr.Number(), outputs=gr.Text())
# demo.launch()

# ________________________________________________________


import gradio as gr
import spaces
import torch

from transformers import AutoProcessor, AutoModelForMultimodalLM

MODEL_ID = "Qwen/Qwen3.5-2B"

print("Loading Qwen3.5-2B...")

processor = AutoProcessor.from_pretrained(MODEL_ID)

model = AutoModelForMultimodalLM.from_pretrained(
    MODEL_ID,
    torch_dtype="auto",
    device_map="cuda"
)

model.eval()

print("Qwen3.5-2B loaded successfully!")


@spaces.GPU(duration=120)
def generate_response(prompt):

    if not prompt.strip():
        return "Please enter a message."

    messages = [
        {
            "role": "user",
            "content": [
                {"type": "text", "text": prompt}
            ]
        }
    ]

    inputs = processor.apply_chat_template(
        messages,
        add_generation_prompt=True,
        tokenize=True,
        return_dict=True,
        return_tensors="pt"
    ).to(model.device)

    with torch.inference_mode():
        outputs = model.generate(
            **inputs,
            max_new_tokens=256,
            do_sample=True,
            temperature=0.7,
            top_p=0.8,
            top_k=20
        )

    generated_tokens = outputs[
        0, inputs["input_ids"].shape[-1]:
    ]

    response = processor.decode(
        generated_tokens,
        skip_special_tokens=True
    )

    return response.strip()


demo = gr.Interface(
    fn=generate_response,
    inputs=gr.Textbox(
        label="Your message",
        placeholder="Ask Qwen something...",
        lines=3
    ),
    outputs=gr.Textbox(label="Qwen's response", lines=8),
    title="Whirlpool AI",
    description="Chat with Qwen3.5-2B",
    api_name="predict"
)

demo.launch()
