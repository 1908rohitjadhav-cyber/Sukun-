// Quick script to test if audio streaming works
const { PrismaClient } = require('@prisma/client');
const http = require('http');
const fs = require('fs');

const prisma = new PrismaClient();

async function testAudio() {
  try {
    // Get first song
    const songs = await prisma.song.findMany({ take: 1 });
    
    if (songs.length === 0) {
      console.log('❌ No songs found in database!');
      return;
    }

    const song = songs[0];
    console.log('✅ Testing song:', song.title);
    console.log('   ID:', song.id);
    console.log('   File:', song.url);

    // Test stream endpoint
    const streamUrl = `http://localhost:5000/api/songs/stream/${song.id}`;
    console.log('   Stream URL:', streamUrl);

    http.get(streamUrl, (res) => {
      if (res.statusCode === 200) {
        console.log('✅ Stream endpoint works!');
        console.log('   Content-Type:', res.headers['content-type']);
        console.log('   Content-Length:', res.headers['content-length']);
        
        let size = 0;
        res.on('data', (chunk) => {
          size += chunk.length;
        });
        
        res.on('end', () => {
          console.log(`✅ Successfully streamed ${size} bytes`);
          process.exit(0);
        });
      } else {
        console.log('❌ Stream failed with status:', res.statusCode);
        process.exit(1);
      }
    }).on('error', (err) => {
      console.error('❌ Error:', err.message);
      process.exit(1);
    });

  } catch (error) {
    console.error('❌ Database error:', error.message);
    process.exit(1);
  }
}

testAudio();
