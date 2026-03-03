from diffusers import DiffusionPipeline
import torch
import sys
import os
from datetime import datetime

# Get prompt from command line argument
if len(sys.argv) < 2:
    print("Error: No prompt provided", file=sys.stderr)
    sys.exit(1)

prompt = sys.argv[1]

# Create output directory if it doesn't exist
output_dir = os.path.join(os.path.dirname(__file__), '../output')
os.makedirs(output_dir, exist_ok=True)

try:
    # Load the diffusion pipeline
    pipe = DiffusionPipeline.from_pretrained(
        "stabilityai/stable-diffusion-xl-base-1.0", 
        torch_dtype=torch.float16, 
        use_safetensors=True, 
        variant="fp16"
    )
    
    # Uncomment to use GPU
    # pipe.to("cuda")
    
    # Generate image from prompt
    images = pipe(prompt=prompt).images[0]
    
    # Save the image with timestamp
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    image_filename = f"generated_{timestamp}.png"
    image_path = os.path.join(output_dir, image_filename)
    
    images.save(image_path)
    
    # Print the path so the Node.js server can read it
    print(image_path)
    
except Exception as e:
    print(f"Error generating image: {str(e)}", file=sys.stderr)
    sys.exit(1)