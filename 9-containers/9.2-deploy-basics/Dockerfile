FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

# Cloudflare looks for PORT environment variable or defaults to 8080
ENV PORT=8080
EXPOSE 8080

CMD ["python", "app.py"]
