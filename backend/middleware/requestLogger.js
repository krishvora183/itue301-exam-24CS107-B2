module.exports = function requestLogger(req, res, next) {
  const start = performance.now();
  res.on('finish', () => {
    const time = (performance.now() - start).toFixed(2);
    console.log(`[${req.method}] [${req.originalUrl.split('?')[0]}] [${res.statusCode}] [${time} ms]`);
  });
  next();
};
