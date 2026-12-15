# The validators of `pnpm test:conformance`: the W3C's feed validator, the official sitemap schema and a sitemap crawler.
FROM python:3.15-slim@sha256:b70a7fb3e60ceaf202ec9643be7d05cfddd334840ec58c54cda64242d743e41d
# The W3C publishes no release of its validator: a commit, which names its content.
ADD https://github.com/w3c/feedvalidator.git#e2700985840aedba33744317f0045dfecb7fd709 /feedvalidator
RUN pip install --no-cache-dir --root-user-action=ignore lxml==6.2.1 html5lib==1.1 rdflib==7.6.0 ultimate-sitemap-parser==1.8.2
COPY schemas /schemas
COPY sitemap.py /sitemap.py
WORKDIR /feedvalidator/src
