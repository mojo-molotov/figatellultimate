# The feed reader of `pnpm test:conformance`, alone in its file so that Dependabot proposes its new versions.
FROM freshrss/freshrss:1.31.0@sha256:31b0acfcb8e11600aa6ce697ff8d9d7ea620c85d766e5e764f487b433d20d066
# Its cache lasts a second instead of 800: the tests refresh a feed right after changing it.
RUN sed -i -E "s/('cache_duration(_min)?' => )[0-9]+/\\11/" /var/www/FreshRSS/config.default.php && grep -q "'cache_duration' => 1," /var/www/FreshRSS/config.default.php
