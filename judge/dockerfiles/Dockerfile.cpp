FROM gcc:13-bookworm
RUN useradd -u 1001 -m runner
USER runner
WORKDIR /sandbox
