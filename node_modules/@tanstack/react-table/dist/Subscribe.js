'use client';

import { shallow, useSelector } from "@tanstack/react-store";

// src/Subscribe.ts
function Subscribe(props) {
	const selected = useSelector(props.source, props.selector, { compare: shallow });
	return typeof props.children === "function" ? props.children(selected) : props.children;
}

export { Subscribe };