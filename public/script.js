document.getElementById("uploadForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const fileInput = document.getElementById("leafImage");
  const file = fileInput.files[0];
  if (!file) return alert("Please upload a leaf image");

  const reader = new FileReader();
  reader.onload = function (event) {
    const img = new Image();
    img.onload = function () {
      const canvas = document.getElementById("canvas");
      const ctx = canvas.getContext("2d");

      // Resize image to smaller size for faster analysis
      const width = 300;
      const height = (img.height / img.width) * 300;
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      const imageData = ctx.getImageData(0, 0, width, height);
      const pixels = imageData.data;

      let healthyPixels = 0;
      let diseasedPixels = 0;

      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];

        // Ignore very dark/white background pixels
        if (r + g + b < 100 || r + g + b > 720) continue;

        // Detect healthy green: green is dominant and strong
        if (g > r + 20 && g > b + 20 && g > 80) {
          healthyPixels++;
        }
        // Detect diseased: brown/yellow/black areas
        else if (
          (r > g && r > b && g > 40) || // brown/yellowish
          (r > 80 && g > 80 && b < 60) || // yellow tones
          (r < 60 && g < 60 && b < 60) // black/dark
        ) {
          diseasedPixels++;
        }
      }

      const total = healthyPixels + diseasedPixels;
      const diseaseRatio = (diseasedPixels / total) * 100;

      let resultText = "";
      let color = "";

      if (diseaseRatio > 20) {
        resultText = `🩺 Diseased Leaf Detected (${diseaseRatio.toFixed(1)}% affected)`;
        color = "red";
      } else {
        resultText = `🌿 Healthy Leaf Detected (${(100 - diseaseRatio).toFixed(1)}% healthy)`;
        color = "limegreen";
      }

      document.getElementById("result").innerHTML = `<span style="color:${color}">${resultText}</span>`;
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
});
