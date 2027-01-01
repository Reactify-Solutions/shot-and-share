# ffmpeg for video, libheif for the HEIC files iPhones produce.
FROM node:22-trixie-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      ffmpeg libheif-examples libheif-plugin-libde265 libheif-plugin-dav1d ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY index.mjs ./

# No dependencies on purpose. Everything it needs is in Node's standard library
# plus Debian's ffmpeg and libheif, so there is no npm supply chain attached to
# the one process in this system that parses files uploaded by strangers.
USER node

ENV POLL_SECONDS=20 BATCH=1
CMD ["node", "index.mjs"]
