import { Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from "@angular/forms";

@Component({
  selector: 'app-about-us',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './about-us.component.html',
  styleUrl: './about-us.component.css'
})
export class AboutUsComponent {
  groupPhoto = 'assets/AgileTeam3.jpeg';

  teamMembers = [
    {
      name: 'Alvarez, Albert',
      role: 'Chief Operations',
      bio: 'Leading our ground crew with 10 years of logistics experience.',
      image: 'assets/high tigh.jpg'
    },
    {
      name: 'Nicholas Jara',
      role: 'Head UI Engineer',
      bio: "He is earning his Master's Degree of Artificial Intelligence. He is the Vice President of the Community Service x Computer Scienc Club. His interest are photograpy, cooking, the Gym, and being a part of the Utep community ",
      image: 'assets/nico.jpg'
    },
    {
      name: 'Johnson, Isaiah D',
      role: 'Head Backend Expert',
      bio: 'I’m Isaiah Johnson, a senior Computer Science student at UTEP with a passion for building practical and user-friendly applications. I enjoy working across the full stack, from designing clean interfaces to handling backend logic. I’m always looking to learn something new and improve my development skills.',
      image: 'assets/isaiah.jpg'
    },
    {
      name: 'Cruz, Julian I',
      role: 'Customer Lead',
      bio: "I am a senior earning his Bachelor's Degree in Computer Science. My hobbies include keeping up with current movie releases, video games, and puzzles. ",
      image: 'assets/Julian.jpeg'
    }
  ];

  constructor(private router: Router) { }

  navToLogin() {
    this.router.navigate(["/login"]);
  }

  navToHomePage() {
    this.router.navigate(["/"]);
  }

}
