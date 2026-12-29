FROM openjdk:17-slim
RUN useradd -u 1001 -m runner
USER runner
WORKDIR /sandbox
