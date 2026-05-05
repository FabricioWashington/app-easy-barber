const repo = require('./linkRepository');

async function getLink(req, res, next) {
  try {
    const link = await repo.getLink(req.user.barbearia_id);
    res.json(link || { online: false, slug: null });
  } catch (e) { next(e); }
}

async function salvarLink(req, res, next) {
  try {
    const { slug, online } = req.body;
    const link = await repo.upsertLink(req.user.barbearia_id, { slug, online });
    res.json(link);
  } catch (e) { next(e); }
}

module.exports = { getLink, salvarLink };
