# Only bump Node.js and pnpm to releases at least 7 days old.
FROM node:26.13.0-trixie-slim@sha256:e4db4c914bf8ad241bd24804fc25d272d89bad97e68cdc8a1414862790a02c39

# vim is the editor git falls back to (`editor`). No npm or corepack: pnpm only.
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl git openssh-client vim \
    && rm -rf /var/lib/apt/lists/* \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
        /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack

USER node
# The same version as `packageManager` in package.json
ARG PNPM_VERSION=12.15.0
ENV PNPM_HOME="/home/node/.local/share/pnpm"
RUN curl -fsSL https://get.pnpm.io/install.sh | env PNPM_VERSION=$PNPM_VERSION SHELL=bash sh -
# pnpm 11+ installs global binaries (including itself) under `bin`
ENV PATH="$PNPM_HOME/bin:$PATH"
