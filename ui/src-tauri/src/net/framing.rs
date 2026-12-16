use bytes::BytesMut;
use tokio_util::codec::{Decoder, Encoder};

/// Hard cap for one newline-delimited TCP JSON frame (bytes before `\n`).
/// File chunks are base64 in JSON; keep headroom above typical chunk sizes.
pub const MAX_LINE_BYTES: usize = 4 * 1024 * 1024;

#[derive(Debug, Default)]
pub struct LineCodec;

impl LineCodec {
    fn take_line(src: &mut BytesMut, newline_at: usize) -> Result<Option<String>, std::io::Error> {
        let mut line = src.split_to(newline_at);
        let _ = src.split_to(1); // consume `\n`
        if line.last() == Some(&b'\r') {
            line.truncate(line.len() - 1);
        }
        if line.len() > MAX_LINE_BYTES {
            return Err(std::io::Error::new(
                std::io::ErrorKind::InvalidData,
                format!("tcp line exceeds {MAX_LINE_BYTES} bytes"),
            ));
        }
        let s = String::from_utf8_lossy(&line).trim().to_string();
        if s.is_empty() {
            return Ok(None);
        }
        Ok(Some(s))
    }
}

impl Decoder for LineCodec {
    type Item = String;
    type Error = std::io::Error;

    fn decode(&mut self, src: &mut BytesMut) -> Result<Option<Self::Item>, Self::Error> {
        if src.len() > MAX_LINE_BYTES && !src.contains(&b'\n') {
            return Err(std::io::Error::new(
                std::io::ErrorKind::InvalidData,
                format!("tcp line exceeds {MAX_LINE_BYTES} bytes without newline"),
            ));
        }
        if let Some(i) = src.iter().position(|b| *b == b'\n') {
            if i > MAX_LINE_BYTES {
                return Err(std::io::Error::new(
                    std::io::ErrorKind::InvalidData,
                    format!("tcp line exceeds {MAX_LINE_BYTES} bytes"),
                ));
            }
            return Self::take_line(src, i);
        }
        Ok(None)
    }

    fn decode_eof(&mut self, src: &mut BytesMut) -> Result<Option<Self::Item>, Self::Error> {
        if src.is_empty() {
            return Ok(None);
        }
        if let Some(item) = self.decode(src)? {
            return Ok(Some(item));
        }
        if src.is_empty() {
            return Ok(None);
        }
        if src.len() > MAX_LINE_BYTES {
            return Err(std::io::Error::new(
                std::io::ErrorKind::InvalidData,
                format!("tcp line exceeds {MAX_LINE_BYTES} bytes"),
            ));
        }
        let line = src.split_to(src.len());
        let s = String::from_utf8_lossy(&line).trim().to_string();
        if s.is_empty() {
            Ok(None)
        } else {
            Ok(Some(s))
        }
    }
}

impl Encoder<String> for LineCodec {
    type Error = std::io::Error;

    fn encode(&mut self, item: String, dst: &mut BytesMut) -> Result<(), Self::Error> {
        if item.len() > MAX_LINE_BYTES {
            return Err(std::io::Error::new(
                std::io::ErrorKind::InvalidData,
                format!("tcp line exceeds {MAX_LINE_BYTES} bytes"),
            ));
        }
        dst.extend_from_slice(item.as_bytes());
        if !item.ends_with('\n') {
            dst.extend_from_slice(b"\n");
        }
        Ok(())
    }
}

pub fn encode_json_line<T: serde::Serialize>(value: &T) -> Result<String, String> {
    serde_json::to_string(value).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    use bytes::BytesMut;

    #[test]
    fn decode_lines() {
        let mut codec = LineCodec;
        let mut buf = BytesMut::from(&b"{\"a\":1}\n{\"b\":2}\n"[..]);
        assert_eq!(codec.decode(&mut buf).unwrap().unwrap(), "{\"a\":1}");
        assert_eq!(codec.decode(&mut buf).unwrap().unwrap(), "{\"b\":2}");
    }

    #[test]
    fn decode_crlf_and_partial() {
        let mut codec = LineCodec;
        let mut buf = BytesMut::from(&b"{\"a\":1}\r\n{\"b\":"[..]);
        assert_eq!(codec.decode(&mut buf).unwrap().unwrap(), "{\"a\":1}");
        assert!(codec.decode(&mut buf).unwrap().is_none());
        buf.extend_from_slice(b"2}\n");
        assert_eq!(codec.decode(&mut buf).unwrap().unwrap(), "{\"b\":2}");
    }

    #[test]
    fn decode_eof_final_line_without_newline() {
        let mut codec = LineCodec;
        let mut buf = BytesMut::from(&b"{\"done\":true}"[..]);
        assert!(codec.decode(&mut buf).unwrap().is_none());
        assert_eq!(
            codec.decode_eof(&mut buf).unwrap().unwrap(),
            "{\"done\":true}"
        );
    }

    #[test]
    fn encode_appends_newline_once() {
        let mut codec = LineCodec;
        let mut out = BytesMut::new();
        codec.encode("{\"x\":1}".into(), &mut out).unwrap();
        assert_eq!(&out[..], b"{\"x\":1}\n");
        out.clear();
        codec.encode("{\"x\":1}\n".into(), &mut out).unwrap();
        assert_eq!(&out[..], b"{\"x\":1}\n");
    }

    #[test]
    fn rejects_oversized_line_without_newline() {
        let mut codec = LineCodec;
        let mut buf = BytesMut::zeroed(MAX_LINE_BYTES + 1);
        for b in buf.iter_mut() {
            *b = b'a';
        }
        let err = codec.decode(&mut buf).unwrap_err();
        assert_eq!(err.kind(), std::io::ErrorKind::InvalidData);
    }

    #[test]
    fn encode_json_line_roundtrip_shape() {
        let line = encode_json_line(&serde_json::json!({"type":"ping","from":1})).unwrap();
        assert!(!line.contains('\n'));
        let v: serde_json::Value = serde_json::from_str(&line).unwrap();
        assert_eq!(v["type"], "ping");
    }
}
