// Public projects with a root runtime manifest. Order is stable across refreshes.
export const targets={
  javascript:`
    axios/axios fastify/fastify koajs/koa npm/cli webpack/webpack rollup/rollup
    prettier/prettier eslint/eslint stylelint/stylelint parcel-bundler/parcel
    yargs/yargs sindresorhus/ora sindresorhus/got expressjs/morgan expressjs/cors
    expressjs/body-parser expressjs/session expressjs/compression expressjs/generator
    expressjs/serve-static expressjs/multer pillarjs/router pillarjs/send
    node-fetch/node-fetch cheeriojs/cheerio jsdom/jsdom markdown-it/markdown-it
    markedjs/marked postcss/postcss postcss/autoprefixer browserslist/browserslist
    babel/babel remy/nodemon mochajs/mocha jestjs/jest
    handlebars-lang/handlebars.js eleventy/eleventy TryGhost/node-sqlite3
    Automattic/mongoose sequelize/sequelize knex/knex redis/ioredis
    mysqljs/mysql sidorares/node-mysql2 Unitech/pm2 winstonjs/winston
    pinojs/pino lovell/sharp sass/dart-sass prettier/eslint-config-prettier
    TypeStrong/ts-node chaijs/chai sinonjs/sinon ajv-validator/ajv
    remix-run/react-router d3/d3 nodeca/js-yaml vercel/serve
    http-party/http-server tj/commander.js angular/angular-cli
  `,
  python:`
    fastapi/fastapi encode/httpx encode/starlette pallets/flask pallets/werkzeug
    pallets/jinja django/django encode/django-rest-framework pydantic/pydantic
    python-poetry/poetry psf/black astral-sh/ruff pytest-dev/pytest
    scrapy/scrapy python/cpython ipython/ipython jupyter/notebook
    jupyterlab/jupyterlab numpy/numpy pandas-dev/pandas scikit-learn/scikit-learn
    scipy/scipy matplotlib/matplotlib mwaskom/seaborn huggingface/transformers
    huggingface/datasets huggingface/huggingface_hub openai/openai-python
    anthropics/anthropic-sdk-python Textualize/rich Textualize/textual
    fastapi/typer streamlit/streamlit gradio-app/gradio bokeh/bokeh
    home-assistant/core celery/celery ansible/ansible httpie/cli
    mitmproxy/mitmproxy python/mypy sphinx-doc/sphinx aio-libs/aiohttp
    certbot/certbot
  `,
  go:`
    docker/cli kubernetes/kubernetes kubernetes/kubectl helm/helm
    prometheus/prometheus prometheus/node_exporter grafana/grafana
    hashicorp/terraform hashicorp/vault hashicorp/consul hashicorp/nomad
    hashicorp/packer gohugoio/hugo syncthing/syncthing rclone/rclone
    gin-gonic/gin gofiber/fiber labstack/echo golangci/golangci-lint
    spf13/cobra spf13/viper stretchr/testify etcd-io/etcd cockroachdb/cockroach
    caddyserver/caddy traefik/traefik minio/minio containerd/containerd
    k3s-io/k3s derailed/k9s junegunn/fzf jesseduffield/lazygit
    charmbracelet/bubbletea charmbracelet/lipgloss nektos/act
    go-gitea/gitea golang/tools
  `,
  rust:`
    sharkdp/bat sharkdp/fd eza-community/eza starship/starship
    dandavison/delta casey/just nushell/nushell alacritty/alacritty
    rust-lang/rustup rust-lang/mdBook rust-lang/cargo
  `
}
// Kept out of the comparison set for a repeatable coverage check.
export const pilot={
  javascript:'expressjs/cookie-parser pugjs/pug sindresorhus/execa ctimmerm/axios-mock-adapter nodemailer/nodemailer npm/node-semver eslint/eslint-plugin-markdown chalk/boxen nodeca/argparse tapjs/node-tap npm/node-gyp vercel/ncc nodejs/undici',
  python:'pypa/build pypa/twine encode/uvicorn python-pillow/Pillow python-trio/trio pypa/pipx python-jsonschema/jsonschema python-babel/babel python-attrs/attrs psf/requests-html python-pendulum/pendulum python-poetry/poetry-core',
  go:'charmbracelet/glow goreleaser/goreleaser restic/restic getsops/sops wailsapp/wails golang-migrate/migrate go-task/task cli/go-gh go-chi/chi go-playground/validator uber-go/zap sirupsen/logrus google/go-github tailscale/tailscale gruntwork-io/terragrunt',
  rust:'ajeetdsouza/zoxide ducaale/xh bootandy/dust'
}
