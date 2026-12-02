CREATE TABLE "HomeYouTubeVideos" (
    "id" TEXT NOT NULL,
    "videoIds" TEXT[] NOT NULL,

    CONSTRAINT "HomeYouTubeVideos_pkey" PRIMARY KEY ("id")
);

INSERT INTO "HomeYouTubeVideos" ("id", "videoIds")
VALUES ('home', ARRAY['VYysxfzgMx0', 'N2g1gFCXq1g', '_gYoP3U2hFE']);
